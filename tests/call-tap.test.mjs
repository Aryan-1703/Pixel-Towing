// Unit tests for the call-tap parser and the request guards shared by server.mjs endpoints.
import { test } from "node:test";
import assert from "node:assert/strict";

import { CALL_TAP_PATH, MAX_CALL_TAP_BODY_BYTES, parseCallTap } from "../server/callTap.mjs";
import {
	UNKNOWN_CLIENT,
	UNKNOWN_PATH,
	clientIp,
	createEndpointLimits,
	createRateLimiter,
	ipKey,
	isSameOrigin,
} from "../server/requestGuards.mjs";
import { CALL_TAP_ENDPOINT } from "../src/utils/callTapTracking.ts";

test("the browser beacons to the path the server listens on", () => {
	assert.equal(CALL_TAP_ENDPOINT, CALL_TAP_PATH);
});

const KNOWN = new Set(["/", "/tow-cost-calculator", "/locations/mississauga"]);
const body = value => JSON.stringify(value);

test("a valid tap keeps its cta and known path", () => {
	assert.deepEqual(parseCallTap(body({ cta: "sticky-call-bar", path: "/locations/mississauga" }), KNOWN), {
		ok: true,
		tap: { cta: "sticky-call-bar", path: "/locations/mississauga" },
	});
});

test("an unknown path is logged as (other), never echoed", () => {
	const result = parseCallTap(body({ cta: "hero-call", path: "/<script>alert(1)</script>" }), KNOWN);
	assert.equal(result.ok, true);
	assert.equal(result.tap.path, UNKNOWN_PATH);
});

test("malformed bodies are rejected", () => {
	for (const raw of ["", "not json", "null", "[]", "42", body({ path: "/" })]) {
		assert.equal(parseCallTap(raw, KNOWN).ok, false, `accepted ${JSON.stringify(raw)}`);
	}
	assert.equal(parseCallTap(body({ cta: "hero-call", path: 7 }), KNOWN).ok, false);
});

test("cta must be a short kebab-case id", () => {
	const rejected = ["", "Hero-Call", "hero_call", "hero call", "-hero", "hero-", "a\nb", "x".repeat(41), 5];
	for (const cta of rejected) {
		assert.equal(parseCallTap(body({ cta, path: "/" }), KNOWN).ok, false, `accepted cta ${JSON.stringify(cta)}`);
	}
	assert.equal(parseCallTap(body({ cta: "x".repeat(40), path: "/" }), KNOWN).ok, true);
});

test("the body cap leaves room for a real payload", () => {
	const longest = body({ cta: "x".repeat(40), path: "/blog/deductible-waived-collision-repair-brampton" });
	assert.ok(Buffer.byteLength(longest) < MAX_CALL_TAP_BODY_BYTES);
});

test("only same-origin beacons count", () => {
	assert.equal(isSameOrigin("https://pixeltowing.com", "pixeltowing.com"), true);
	assert.equal(isSameOrigin("http://localhost:3000", "localhost:3000"), true);
	assert.equal(isSameOrigin("https://evil.example", "pixeltowing.com"), false);
	assert.equal(isSameOrigin("https://pixeltowing.com.evil.example", "pixeltowing.com"), false);
	assert.equal(isSameOrigin(undefined, "pixeltowing.com"), false);
	assert.equal(isSameOrigin("null", "pixeltowing.com"), false);
	assert.equal(isSameOrigin("https://pixeltowing.com", undefined), false);
});

test("rate limiter allows up to the limit per window, then resets", () => {
	let time = 0;
	const { allow, wouldAllow } = createRateLimiter({ limit: 2, windowMs: 1000, maxKeys: 10, now: () => time });
	assert.equal(wouldAllow("a"), true);
	assert.equal(wouldAllow("a"), true, "wouldAllow records nothing");
	assert.equal(allow("a"), true);
	assert.equal(allow("a"), true);
	assert.equal(allow("a"), false);
	assert.equal(allow("b"), true, "clients are limited separately");
	time = 1000;
	assert.equal(allow("a"), true, "a new window starts after windowMs");
});

test("rate limiter memory is bounded", () => {
	let time = 0;
	const { allow } = createRateLimiter({ limit: 5, windowMs: 1000, maxKeys: 2, now: () => time });
	assert.equal(allow("a"), true);
	assert.equal(allow("b"), true);
	assert.equal(allow("c"), false, "a full table refuses new clients");
	assert.equal(allow("a"), true, "known clients still count");
	time = 1000;
	assert.equal(allow("c"), true, "expired windows are swept to make room");
});

test("client IP prefers Cloudflare, then the proxy-added forwarded address", () => {
	const req = (headers, remoteAddress = "10.0.0.1") => ({ headers, socket: { remoteAddress } });
	assert.equal(clientIp(req({ "cf-connecting-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2" })), "1.1.1.1");
	// The rightmost entry is the one Railway's proxy appended; the left ones are client-supplied.
	assert.equal(clientIp(req({ "x-forwarded-for": "6.6.6.6, 3.3.3.3" })), "3.3.3.3");
	assert.equal(clientIp(req({})), "10.0.0.1");
});

test("client IP ignores malformed header values, so keys stay short", () => {
	const req = (headers, remoteAddress) => ({ headers, socket: { remoteAddress } });
	const junk = "x".repeat(16_000);
	assert.equal(clientIp(req({ "cf-connecting-ip": junk, "x-forwarded-for": "4.4.4.4" }, "10.0.0.1")), "4.4.4.4");
	assert.equal(clientIp(req({ "x-forwarded-for": `1.1.1.1, ${junk}` }, "10.0.0.1")), "10.0.0.1");
	assert.equal(clientIp(req({}, undefined)), UNKNOWN_CLIENT);
	// net.isIP accepts IPv6 zone IDs of any length; they must never become keys.
	const zoned = `fe80::1%${"a".repeat(5000)}`;
	assert.equal(clientIp(req({ "cf-connecting-ip": zoned }, "10.0.0.1")), "10.0.0.1");
	assert.equal(clientIp(req({ "cf-connecting-ip": "fe80::1%eth0" }, "10.0.0.1")), "10.0.0.1");
});

test("IPv6 clients are keyed by their /64, IPv4-mapped addresses by the IPv4", () => {
	assert.equal(ipKey("2001:db8:1:2:aaaa::1"), "2001:0db8:0001:0002::/64");
	assert.equal(ipKey("2001:db8:1:2:bbbb:cccc:dddd:eeee"), "2001:0db8:0001:0002::/64");
	assert.equal(ipKey("2001:db8::1"), "2001:0db8:0000:0000::/64");
	assert.equal(ipKey("::1"), "0000:0000:0000:0000::/64");
	assert.equal(ipKey("::ffff:1.2.3.4"), "1.2.3.4");
	assert.equal(ipKey("1.2.3.4"), "1.2.3.4");
	const req = ip => ({ headers: { "cf-connecting-ip": ip }, socket: {} });
	assert.equal(clientIp(req("2001:DB8:1:2::9")), "2001:0db8:0001:0002::/64");
});

test("a client over its own limit doesn't use up the site-wide budget", () => {
	const allow = createEndpointLimits({
		perClient: { limit: 1, windowMs: 1000 },
		siteWide: { limit: 2, windowMs: 1000 },
		maxClients: 10,
		now: () => 0,
	});
	const from = ip => ({ headers: { "cf-connecting-ip": ip }, socket: {} });
	assert.equal(allow(from("1.1.1.1")), true);
	for (let i = 0; i < 5; i += 1) assert.equal(allow(from("1.1.1.1")), false);
	assert.equal(allow(from("2.2.2.2")), true, "site-wide budget left for another client");
	assert.equal(allow(from("3.3.3.3")), false, "site-wide limit holds across clients");
});

test("a request refused site-wide doesn't record its client key", () => {
	let time = 0;
	const allow = createEndpointLimits({
		perClient: { limit: 1, windowMs: 1000 },
		siteWide: { limit: 1, windowMs: 100 },
		maxClients: 10,
		now: () => time,
	});
	const from = ip => ({ headers: { "cf-connecting-ip": ip }, socket: {} });
	assert.equal(allow(from("1.1.1.1")), true);
	assert.equal(allow(from("2.2.2.2")), false, "site-wide budget spent");
	time = 100;
	assert.equal(allow(from("2.2.2.2")), true, "the refused request didn't use the client's own limit");
});
