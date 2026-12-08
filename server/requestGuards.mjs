/**
 * Guards shared by the site's small POST endpoints (server/callTap.mjs,
 * server/cspReport.mjs): origin check, rate limiting, the rate-limit key, and
 * the page path that may appear in a log line. Unit-tested in
 * tests/call-tap.test.mjs.
 *
 * The client IP is held in memory only, as a rate-limit key, and never logged.
 */

import { isIP } from "node:net";

/** Logged instead of a path the site doesn't have, so log lines stay bounded. */
export const UNKNOWN_PATH = "(other)";

/** A path for a log line: one of the site's pages, or UNKNOWN_PATH. Never echoes input. */
export const loggablePath = (path, knownPaths) => (knownPaths.has(path) ? path : UNKNOWN_PATH);

/**
 * Same-origin check. Browsers send Origin with a sendBeacon POST. A missing or
 * foreign Origin isn't a request from our pages.
 */
export function isSameOrigin(originHeader, hostHeader) {
	if (typeof originHeader !== "string" || typeof hostHeader !== "string") return false;
	try {
		return new URL(originHeader).host === hostHeader.toLowerCase();
	} catch {
		return false;
	}
}

/**
 * Fixed-window, in-memory rate limiter. Returns `{ allow, wouldAllow }`:
 * `allow(key)` records one request if the key is under its limit, and
 * `wouldAllow(key)` answers the same question without recording anything.
 *
 * Good enough for one instance. With several instances each has its own
 * window, which only makes the limit looser. `maxKeys` bounds memory: once
 * reached, expired windows are swept, and if none have expired a new key is
 * refused rather than growing the map.
 */
export function createRateLimiter({ limit, windowMs, maxKeys, now = Date.now }) {
	const windows = new Map();
	const isLive = (window, time) => window !== undefined && time - window.start < windowMs;

	const sweep = time => {
		for (const [key, window] of windows) {
			if (!isLive(window, time)) windows.delete(key);
		}
	};

	const hasRoomFor = (key, time) => {
		if (windows.has(key) || windows.size < maxKeys) return true;
		sweep(time);
		return windows.size < maxKeys;
	};

	const wouldAllow = key => {
		const time = now();
		const window = windows.get(key);
		return isLive(window, time) ? window.count < limit : hasRoomFor(key, time);
	};

	const allow = key => {
		if (!wouldAllow(key)) return false;
		const time = now();
		const window = windows.get(key);
		const next = isLive(window, time) ? { start: window.start, count: window.count + 1 } : { start: time, count: 1 };
		windows.set(key, next);
		return true;
	};

	return { allow, wouldAllow };
}

/** Rate-limit key for a request that carries no usable address. */
export const UNKNOWN_CLIENT = "unknown";

/** Longest textual IP address (an IPv4-mapped IPv6 address). */
const MAX_IP_LENGTH = 45;
const IPV6_GROUPS = 8;
/** Hextets in a /64: one household or one server usually holds a whole /64. */
const IPV6_PREFIX_GROUPS = 4;

/**
 * A well-formed public client address, or null. Rejects anything long and any
 * IPv6 zone ID ("fe80::1%eth0"): net.isIP accepts zone IDs of any length, which
 * would let a forged header create huge rate-limit keys.
 */
function validIp(value) {
	if (typeof value !== "string") return null;
	const ip = value.trim();
	if (ip.length > MAX_IP_LENGTH || ip.includes("%")) return null;
	return isIP(ip) ? ip : null;
}

/**
 * The rate-limit key for an address: IPv4 as is, IPv6 by its /64 network, so
 * a client can't dodge its limit by rotating addresses inside its own /64.
 */
export function ipKey(ip) {
	if (isIP(ip) === 4) return ip;
	const embeddedV4 = ip.slice(ip.lastIndexOf(":") + 1);
	if (isIP(embeddedV4) === 4) return embeddedV4;
	const [head, tail = ""] = ip.toLowerCase().split("::");
	const headGroups = head ? head.split(":") : [];
	const tailGroups = tail ? tail.split(":") : [];
	const zeros = Array(IPV6_GROUPS - headGroups.length - tailGroups.length).fill("0");
	const groups = [...headGroups, ...zeros, ...tailGroups].map(group => group.padStart(4, "0"));
	return `${groups.slice(0, IPV6_PREFIX_GROUPS).join(":")}::/64`;
}

/**
 * Client address, used only as a rate-limit key and never logged.
 *
 * Through Cloudflare, cf-connecting-ip is the visitor. Without it, the
 * rightmost x-forwarded-for entry is the one Railway's proxy appended; the
 * entries to its left are whatever the client sent. A direct request to the
 * Railway domain can forge cf-connecting-ip, which is why every endpoint also
 * has a site-wide limit (see createEndpointLimits).
 */
export function clientIp(req) {
	const cfIp = validIp(req.headers["cf-connecting-ip"]);
	if (cfIp) return ipKey(cfIp);
	const forwarded = req.headers["x-forwarded-for"];
	if (typeof forwarded === "string") {
		const proxyAdded = validIp(forwarded.split(",").at(-1));
		if (proxyAdded) return ipKey(proxyAdded);
	}
	const socketIp = validIp(req.socket?.remoteAddress);
	return socketIp ? ipKey(socketIp) : UNKNOWN_CLIENT;
}

/** Key for a site-wide limiter, which has a single window for everyone. */
const SITE_WIDE_KEY = "site";

/**
 * Two limits for one endpoint, per client and site-wide. Returns a function:
 * request → true if it may proceed.
 *
 * Order matters:
 * - A client already over its own limit is refused before it can use up the
 *   site-wide budget.
 * - A client key is recorded only once the site-wide limit has passed, so new
 *   keys (forged addresses included) can't grow faster than the site-wide
 *   rate. The key table then never fills, and a flood can't lock real
 *   visitors out or force repeated sweeps.
 */
export function createEndpointLimits({ perClient, siteWide, maxClients, now }) {
	const client = createRateLimiter({ ...perClient, maxKeys: maxClients, now });
	const site = createRateLimiter({ ...siteWide, maxKeys: 1, now });
	return req => {
		const key = clientIp(req);
		if (!client.wouldAllow(key) || !site.allow(SITE_WIDE_KEY)) return false;
		return client.allow(key);
	};
}

/**
 * Counts requests refused by a rate limit, so a log can say how many were
 * dropped. `take()` returns the count since the last call and resets it.
 */
export function createDropCounter() {
	let dropped = 0;
	return {
		add: () => {
			dropped += 1;
		},
		take: () => {
			const count = dropped;
			dropped = 0;
			return count;
		},
	};
}
