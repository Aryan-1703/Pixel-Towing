// HTTP tests for the small POST endpoints (call taps, CSP reports) on a real local server.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, request } from "node:http";

import { createCallTapHandler } from "../server/callTap.mjs";
import { MAX_CSP_REPORT_BYTES, createCspReportHandler } from "../server/cspReport.mjs";

const KNOWN = new Set(["/", "/contact"]);
const HEADERS = { "X-Content-Type-Options": "nosniff" };
const logged = [];
const log = line => logged.push(JSON.parse(line));

const callTap = createCallTapHandler({
	knownPaths: KNOWN,
	headers: HEADERS,
	log,
	perClient: { limit: 3, windowMs: 60_000 },
	siteWide: { limit: 100, windowMs: 60_000 },
});
const cspReport = createCspReportHandler({ knownPaths: KNOWN, headers: HEADERS, log });
const routes = { "/tap": callTap, "/csp": cspReport };

let server;
let origin;

before(async () => {
	server = createServer((req, res) => routes[req.url](req, res));
	await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
	origin = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise(resolve => server.close(resolve)));

/**
 * Sends one request. `chunks` are written one by one with no Content-Length,
 * so Node uses chunked transfer encoding.
 */
function send(path, { method = "POST", headers = {}, body, chunks }) {
	return new Promise((resolve, reject) => {
		const req = request(`${origin}${path}`, { method, headers: { Origin: origin, ...headers } }, res => {
			res.resume();
			res.on("end", () => resolve({ status: res.statusCode, headers: res.headers }));
		});
		// The server may close the connection on purpose after a 413.
		req.on("error", err => (err.code === "ECONNRESET" || err.code === "EPIPE" ? null : reject(err)));
		if (chunks) chunks.forEach(chunk => req.write(chunk));
		req.end(body);
	});
}

const tap = (cta, path = "/") => JSON.stringify({ cta, path });

test("a valid tap is logged and answered with 204", async () => {
	const { status, headers } = await send("/tap", { headers: { "cf-connecting-ip": "9.9.9.1" }, body: tap("hero-call", "/contact") });
	assert.equal(status, 204);
	assert.equal(headers["x-content-type-options"], "nosniff");
	assert.equal(headers["cache-control"], "no-store");
	assert.deepEqual(logged.at(-1), { event: "call_tap", cta: "hero-call", path: "/contact" });
});

test("wrong method, foreign origin and bad bodies are refused", async () => {
	assert.equal((await send("/tap", { method: "GET" })).status, 405);
	assert.equal((await send("/tap", { headers: { Origin: "https://evil.example" }, body: tap("x") })).status, 403);
	assert.equal((await send("/tap", { headers: { "cf-connecting-ip": "9.9.9.2" }, body: "{" })).status, 400);
});

test("an oversized body is refused whether declared or chunked", async () => {
	const big = "a".repeat(2048);
	const declared = await send("/tap", { headers: { "cf-connecting-ip": "9.9.9.3" }, body: big });
	assert.equal(declared.status, 413);
	assert.equal(declared.headers.connection, "close");
	const chunked = await send("/tap", { headers: { "cf-connecting-ip": "9.9.9.4" }, chunks: [big, big, big] });
	assert.equal(chunked.status, 413, "a body with no Content-Length is cut off at the cap");
});

test("a small chunked body with no Content-Length still works", async () => {
	const { status } = await send("/tap", { headers: { "cf-connecting-ip": "9.9.9.5" }, chunks: ['{"cta":"sticky-call-bar",', '"path":"/"}'] });
	assert.equal(status, 204);
});

test("a client over the limit gets 429", async () => {
	const headers = { "cf-connecting-ip": "9.9.9.6" };
	const statuses = [];
	for (let i = 0; i < 4; i += 1) statuses.push((await send("/tap", { headers, body: tap("hero-call") })).status);
	assert.deepEqual(statuses, [204, 204, 204, 429]);
});

test("taps refused by a limit are reported with the next valid tap", async () => {
	const { status } = await send("/tap", { headers: { "cf-connecting-ip": "9.9.9.7" }, body: tap("hero-call") });
	assert.equal(status, 204);
	assert.deepEqual(logged.at(-2), { event: "call_taps_dropped", count: 1 });
	assert.deepEqual(logged.at(-1), { event: "call_tap", cta: "hero-call", path: "/" });
});

test("a refused POST closes the connection", async () => {
	const { status, headers } = await send("/tap", { headers: { Origin: "https://evil.example" }, body: tap("x") });
	assert.equal(status, 403);
	assert.equal(headers.connection, "close");
});

test("a CSP report needs a report content type", async () => {
	const report = JSON.stringify({ "csp-report": { "effective-directive": "img-src", "blocked-uri": "data" } });
	assert.equal((await send("/csp", { headers: { "Content-Type": "text/plain" }, body: report })).status, 415);
	assert.equal((await send("/csp", { body: report })).status, 415, "no content type");
});

test("a CSP report is logged without an Origin header", async () => {
	const report = { "csp-report": { "document-uri": "http://127.0.0.1/contact", "effective-directive": "img-src", "blocked-uri": "data" } };
	const { status } = await send("/csp", { headers: { Origin: "", "Content-Type": "application/csp-report" }, body: JSON.stringify(report) });
	assert.equal(status, 204);
	assert.deepEqual(logged.at(-1), { event: "csp_violation", directive: "img-src", blocked: "data", path: "/contact", disposition: "(none)" });
});

test("an oversized CSP report is refused", async () => {
	const { status } = await send("/csp", {
		headers: { "Content-Type": "application/csp-report" },
		body: "a".repeat(MAX_CSP_REPORT_BYTES + 1),
	});
	assert.equal(status, 413);
});
