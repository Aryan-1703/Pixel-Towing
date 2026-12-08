/**
 * Plumbing shared by the site's small POST endpoints (/api/call-tap,
 * /api/csp-report): method check, guards, a hard body cap, and answers with no
 * body, so nothing is ever echoed back. Tested over HTTP in
 * tests/small-post.test.mjs.
 */

/** Answers with a status and no body. */
export function sendEmpty(res, status, headers, extraHeaders = {}) {
	res.writeHead(status, { ...headers, "Cache-Control": "no-store", ...extraHeaders });
	res.end();
}

/**
 * Refuses a POST and drops the connection once the answer is out, so an
 * unread body stops flowing instead of being read and discarded.
 */
function refuseAndClose(req, res, status, headers) {
	res.writeHead(status, { ...headers, "Cache-Control": "no-store", Connection: "close" });
	res.end(() => req.destroy());
}

/**
 * Builds the request handler for one small POST endpoint.
 *
 * - `maxBytes`: the largest body accepted. A larger one, declared in
 *   Content-Length or streamed in chunks, gets 413 as soon as it crosses the cap.
 * - `headers`: sent on every answer (the site's security headers).
 * - `refuse(req)`: a status to refuse with (403, 415, 429), or null to go on.
 * - `respond(text)`: handles the body and returns the status to answer with.
 * - `label`: names the endpoint in error logs.
 */
export function createSmallPostHandler({ maxBytes, headers, refuse, respond, label }) {
	return function handleSmallPost(req, res) {
		if (req.method !== "POST") return sendEmpty(res, 405, headers, { Allow: "POST" });
		const refusal = refuse(req);
		if (refusal) return refuseAndClose(req, res, refusal, headers);
		if (Number(req.headers["content-length"]) > maxBytes) return refuseAndClose(req, res, 413, headers);

		const chunks = [];
		let size = 0;
		let finished = false;
		req.on("data", chunk => {
			if (finished) return;
			size += chunk.length;
			if (size <= maxBytes) return void chunks.push(chunk);
			finished = true;
			refuseAndClose(req, res, 413, headers);
		});
		req.on("error", err => {
			console.error(`${label} request failed: ${err.message}`);
			finished = true;
			if (!res.headersSent) sendEmpty(res, 400, headers);
		});
		req.on("end", () => {
			if (finished) return;
			finished = true;
			// Runs outside createServer's try/catch: an uncaught error here would crash the process.
			try {
				sendEmpty(res, respond(Buffer.concat(chunks).toString("utf8")), headers);
			} catch (err) {
				console.error(`${label} handling failed: ${err.message}`);
				if (!res.headersSent) sendEmpty(res, 500, headers);
			}
		});
	};
}
