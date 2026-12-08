/**
 * Call-tap counting for server.mjs. Unit-tested in tests/call-tap.test.mjs.
 *
 * Calls are the site's conversion. When a visitor taps a tel: link, the
 * browser beacons { cta, path } to CALL_TAP_PATH (src/utils/callTapTracking.ts).
 * The server validates the payload and logs one line per tap (event
 * "call_tap"), so taps can be counted from the hosting logs.
 *
 * Privacy: no cookies, IP addresses or user agents are logged.
 *
 * Not authentication: any non-browser client can forge Origin and the payload.
 * Abuse is bounded by the per-client and site-wide limits below, so the worst
 * case is noisy counts during an attack.
 */

import { createDropCounter, createEndpointLimits, isSameOrigin, loggablePath } from "./requestGuards.mjs";
import { createSmallPostHandler } from "./smallPost.mjs";

export const CALL_TAP_PATH = "/api/call-tap";

/** A real payload is ~60 bytes; anything much larger is not ours. */
export const MAX_CALL_TAP_BODY_BYTES = 512;

/** data-cta values are short kebab-case ids ("sticky-call-bar"). */
const CTA_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_CTA_LENGTH = 40;

/** A real visitor taps a call button a few times at most; this only stops floods. */
export const CALL_TAP_PER_CLIENT = { limit: 20, windowMs: 10 * 60 * 1000 };

/**
 * Site-wide ceiling, whatever the client key. A local towing site sees a few
 * taps an hour. This bounds log volume, and how fast new rate-limit keys are
 * created, even when a direct request to the Railway domain forges
 * cf-connecting-ip.
 */
export const CALL_TAP_SITE_WIDE = { limit: 120, windowMs: 60 * 1000 };

/** Clients tracked at once by the rate limiter (bounds its memory). */
const MAX_TRACKED_CLIENTS = 10_000;

/**
 * Validates a beacon body.
 * Returns `{ ok: true, tap: { cta, path } }`, or `{ ok: false, reason }` for a 400.
 * `path` is kept only if it is one of `knownPaths`; otherwise UNKNOWN_PATH.
 */
export function parseCallTap(rawBody, knownPaths) {
	let data;
	try {
		data = JSON.parse(rawBody);
	} catch {
		return { ok: false, reason: "invalid-json" };
	}
	if (data === null || typeof data !== "object" || Array.isArray(data)) {
		return { ok: false, reason: "not-an-object" };
	}

	const { cta, path } = data;
	if (typeof cta !== "string" || cta.length > MAX_CTA_LENGTH || !CTA_PATTERN.test(cta)) {
		return { ok: false, reason: "invalid-cta" };
	}
	if (typeof path !== "string") return { ok: false, reason: "invalid-path" };

	return { ok: true, tap: { cta, path: loggablePath(path, knownPaths) } };
}

/**
 * The POST /api/call-tap handler: same-origin, rate-limited, size-capped, then
 * one "call_tap" log line per valid tap. Taps refused by a rate limit are
 * counted and logged as one "call_taps_dropped" line with the next valid tap,
 * so an undercount is visible.
 * `perClient`, `siteWide` and `now` are there for tests; production uses the defaults.
 */
export function createCallTapHandler({
	knownPaths,
	headers,
	log = console.log,
	perClient = CALL_TAP_PER_CLIENT,
	siteWide = CALL_TAP_SITE_WIDE,
	now,
}) {
	const withinLimits = createEndpointLimits({ perClient, siteWide, maxClients: MAX_TRACKED_CLIENTS, now });
	const drops = createDropCounter();
	return createSmallPostHandler({
		maxBytes: MAX_CALL_TAP_BODY_BYTES,
		headers,
		label: "Call tap",
		refuse: req => {
			if (!isSameOrigin(req.headers.origin, req.headers.host)) return 403;
			if (withinLimits(req)) return null;
			drops.add();
			return 429;
		},
		respond: text => {
			const result = parseCallTap(text, knownPaths);
			if (!result.ok) return 400;
			const dropped = drops.take();
			if (dropped > 0) log(JSON.stringify({ event: "call_taps_dropped", count: dropped }));
			// cta passed a strict pattern and path is a known route, so the line can't be forged.
			log(JSON.stringify({ event: "call_tap", cta: result.tap.cta, path: result.tap.path }));
			return 204;
		},
	});
}
