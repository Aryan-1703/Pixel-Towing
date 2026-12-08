/**
 * Content-Security-Policy violation reports. server.mjs points the policy's
 * report-uri here. Unit-tested in tests/csp-report.test.mjs.
 *
 * Each report becomes one "csp_violation" log line carrying only what's needed
 * to fix the policy: the directive, where the blocked resource came from
 * (origin and path, no query), the page, and whether it was enforced. No IP,
 * user agent or full document URL is logged.
 *
 * Two formats are accepted:
 * - report-uri (what the policy uses): one `{ "csp-report": { "document-uri", "effective-directive", "blocked-uri", … } }`
 * - report-to (Reporting API): an array of `{ type: "csp-violation", body: { documentURL, effectiveDirective, blockedURL, … } }`,
 *   so the policy can switch to report-to later without touching this module.
 */

import { UNKNOWN_PATH, createDropCounter, createEndpointLimits, loggablePath } from "./requestGuards.mjs";
import { createSmallPostHandler } from "./smallPost.mjs";

export const CSP_REPORT_PATH = "/api/csp-report";

/** One report is about 1 KB; a Reporting API batch holds a few. */
export const MAX_CSP_REPORT_BYTES = 16 * 1024;

/**
 * Reports logged from one request. report-uri sends one; a Reporting API batch
 * a few. A forged batch can't write more than this.
 */
export const MAX_REPORTS_PER_REQUEST = 3;

/**
 * Content types browsers use for reports. Requiring one means a third-party
 * page can't post here through its visitors' browsers: a cross-origin request
 * with these types needs a CORS preflight, which this endpoint refuses (405).
 */
const REPORT_CONTENT_TYPES = new Set(["application/csp-report", "application/reports+json", "application/json"]);

const contentTypeOf = req => (req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();

/** A page with a violation sends one report per load; this only stops floods. */
export const CSP_REPORT_PER_CLIENT = { limit: 30, windowMs: 10 * 60 * 1000 };

/** Enough to see a site-wide breakage within a minute, without flooding the log. */
export const CSP_REPORT_SITE_WIDE = { limit: 60, windowMs: 60 * 1000 };

const MAX_TRACKED_CLIENTS = 10_000;

/** Directive names and the keywords browsers use instead of a URL (inline, eval, data…). */
const TOKEN_PATTERN = /^[a-z]+(?:-[a-z]+)*$/;
const MAX_TOKEN_LENGTH = 40;
const MAX_BLOCKED_LENGTH = 120;
const DISPOSITIONS = new Set(["enforce", "report"]);

/** Logged in place of a value that isn't a known shape. */
export const INVALID_VALUE = "(invalid)";
const NO_VALUE = "(none)";

const tokenOrInvalid = value =>
	value.length <= MAX_TOKEN_LENGTH && TOKEN_PATTERN.test(value) ? value : INVALID_VALUE;

/** "script-src-elem", or the first word of an old-style "script-src 'self'". */
function directiveOf(value) {
	if (typeof value !== "string") return INVALID_VALUE;
	return tokenOrInvalid(value.trim().split(/\s+/)[0] ?? "");
}

/** A keyword ("inline"), or the blocked URL's origin and path without its query. */
function blockedOf(value) {
	if (typeof value !== "string" || value === "") return NO_VALUE;
	if (TOKEN_PATTERN.test(value)) return tokenOrInvalid(value);
	try {
		const url = new URL(value);
		if (url.protocol !== "http:" && url.protocol !== "https:") return tokenOrInvalid(url.protocol.slice(0, -1));
		return `${url.origin}${url.pathname}`.slice(0, MAX_BLOCKED_LENGTH);
	} catch {
		return INVALID_VALUE;
	}
}

function dispositionOf(value) {
	if (value === undefined) return NO_VALUE;
	return DISPOSITIONS.has(value) ? value : INVALID_VALUE;
}

function pageOf(documentUrl, knownPaths) {
	try {
		return loggablePath(new URL(documentUrl).pathname, knownPaths);
	} catch {
		return UNKNOWN_PATH;
	}
}

const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);

function toViolation(fields, knownPaths) {
	return {
		directive: directiveOf(fields.directive),
		blocked: blockedOf(fields.blocked),
		path: pageOf(fields.documentUrl, knownPaths),
		disposition: dispositionOf(fields.disposition),
	};
}

/** The raw report objects in a body, in either format, as common fields. */
function rawReports(data) {
	if (isObject(data) && isObject(data["csp-report"])) {
		const report = data["csp-report"];
		return [
			{
				directive: report["effective-directive"] ?? report["violated-directive"],
				blocked: report["blocked-uri"],
				documentUrl: report["document-uri"],
				disposition: report.disposition,
			},
		];
	}
	if (!Array.isArray(data)) return [];
	return data
		.filter(entry => isObject(entry) && entry.type === "csp-violation" && isObject(entry.body))
		.map(({ body }) => ({
			directive: body.effectiveDirective,
			blocked: body.blockedURL,
			documentUrl: body.documentURL,
			disposition: body.disposition,
		}));
}

/**
 * Parses a report body into at most MAX_REPORTS_PER_REQUEST sanitized violations.
 * Returns `{ ok: true, violations }`, or `{ ok: false, reason }` for a 400.
 */
export function parseCspReports(rawBody, knownPaths) {
	let data;
	try {
		data = JSON.parse(rawBody);
	} catch {
		return { ok: false, reason: "invalid-json" };
	}
	const reports = rawReports(data);
	if (reports.length === 0) return { ok: false, reason: "no-reports" };
	const violations = reports.slice(0, MAX_REPORTS_PER_REQUEST).map(fields => toViolation(fields, knownPaths));
	return { ok: true, violations };
}

/**
 * The POST /api/csp-report handler. No origin check: browsers send reports
 * without a usable Origin. The content type, rate limits and the parser bound
 * what an attacker can write; every logged value is a known page, a short
 * token or a URL origin and path. Reports refused by a rate limit are logged
 * as one "csp_reports_dropped" line with the next accepted report, so a flood
 * that hides real reports is visible.
 */
export function createCspReportHandler({
	knownPaths,
	headers,
	log = console.log,
	perClient = CSP_REPORT_PER_CLIENT,
	siteWide = CSP_REPORT_SITE_WIDE,
	now,
}) {
	const withinLimits = createEndpointLimits({ perClient, siteWide, maxClients: MAX_TRACKED_CLIENTS, now });
	const drops = createDropCounter();
	return createSmallPostHandler({
		maxBytes: MAX_CSP_REPORT_BYTES,
		headers,
		label: "CSP report",
		refuse: req => {
			if (!REPORT_CONTENT_TYPES.has(contentTypeOf(req))) return 415;
			if (withinLimits(req)) return null;
			drops.add();
			return 429;
		},
		respond: text => {
			const result = parseCspReports(text, knownPaths);
			if (!result.ok) return 400;
			const dropped = drops.take();
			if (dropped > 0) log(JSON.stringify({ event: "csp_reports_dropped", count: dropped }));
			for (const violation of result.violations) {
				log(JSON.stringify({ event: "csp_violation", ...violation }));
			}
			return 204;
		},
	});
}
