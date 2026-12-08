// Unit tests for the CSP violation-report parser used by server.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";

import { INVALID_VALUE, MAX_REPORTS_PER_REQUEST, parseCspReports } from "../server/cspReport.mjs";
import { UNKNOWN_PATH } from "../server/requestGuards.mjs";

const KNOWN = new Set(["/", "/contact"]);
const parse = value => parseCspReports(JSON.stringify(value), KNOWN);

test("a report-uri report keeps directive, blocked origin and path, and page", () => {
	const result = parse({
		"csp-report": {
			"document-uri": "https://pixeltowing.com/contact?utm_source=x",
			"effective-directive": "script-src-elem",
			"violated-directive": "script-src-elem",
			"blocked-uri": "https://static.example.com/beacon.js?token=secret",
			disposition: "enforce",
		},
	});
	assert.deepEqual(result, {
		ok: true,
		violations: [
			{
				directive: "script-src-elem",
				blocked: "https://static.example.com/beacon.js",
				path: "/contact",
				disposition: "enforce",
			},
		],
	});
});

test("Reporting API batches keep only csp-violation entries", () => {
	const result = parse([
		{ type: "deprecation", body: { id: "x" } },
		{
			type: "csp-violation",
			body: { documentURL: "https://pixeltowing.com/", effectiveDirective: "style-src-attr", blockedURL: "inline", disposition: "report" },
		},
	]);
	assert.equal(result.ok, true);
	assert.deepEqual(result.violations, [
		{ directive: "style-src-attr", blocked: "inline", path: "/", disposition: "report" },
	]);
});

test("an old-style violated-directive keeps only the directive name", () => {
	const result = parse({ "csp-report": { "violated-directive": "img-src 'self' data:", "blocked-uri": "data" } });
	assert.equal(result.violations[0].directive, "img-src");
	assert.equal(result.violations[0].blocked, "data");
});

test("hostile values are never echoed into the log", () => {
	const result = parse({
		"csp-report": {
			"document-uri": "https://evil.example/<script>",
			"effective-directive": "script-src\nFAKE LOG LINE",
			"blocked-uri": "javascript:alert(1)",
			disposition: "<b>",
		},
	});
	const [violation] = result.violations;
	assert.equal(violation.path, UNKNOWN_PATH);
	assert.equal(violation.directive, "script-src", "only the first word is kept");
	assert.equal(violation.blocked, "javascript");
	assert.equal(violation.disposition, INVALID_VALUE);
	assert.equal(parse({ "csp-report": { "effective-directive": "x".repeat(41) } }).violations[0].directive, INVALID_VALUE);
	assert.equal(parse({ "csp-report": { "blocked-uri": "not a url at all" } }).violations[0].blocked, INVALID_VALUE);
});

test("long blocked URLs are cut short", () => {
	const result = parse({ "csp-report": { "blocked-uri": `https://cdn.example.com/${"a".repeat(500)}` } });
	assert.ok(result.violations[0].blocked.length <= 120);
});

test("a batch logs at most MAX_REPORTS_PER_REQUEST violations", () => {
	const entry = { type: "csp-violation", body: { effectiveDirective: "img-src", blockedURL: "data" } };
	const result = parse(Array.from({ length: 50 }, () => entry));
	assert.equal(result.violations.length, MAX_REPORTS_PER_REQUEST);
});

test("bodies without a report are rejected", () => {
	for (const raw of ["", "not json", "null", "{}", "[]", "42", JSON.stringify([{ type: "deprecation", body: {} }])]) {
		assert.equal(parseCspReports(raw, KNOWN).ok, false, `accepted ${JSON.stringify(raw)}`);
	}
});
