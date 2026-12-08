/**
 * Where Puppeteer keeps the browser the prerender uses (scripts/prerender.mjs).
 * Read by both `puppeteer browsers install` (postbuild) and puppeteer.launch().
 *
 * The OS temp folder, not the default ~/.cache/puppeteer. On 2026-12-08 the
 * dependency install left a half-unpacked browser there (folder present,
 * executable missing), and Puppeteer refuses to install over one. The cause
 * was Node 26 (see .node-version). A separate folder keeps the postbuild
 * install independent of whatever the dependency install left behind.
 *
 * A build container's temp folder starts empty and is not copied into the
 * deployed image. On a dev machine it persists, so the browser downloads once.
 */
const { join } = require("node:path");
const { tmpdir } = require("node:os");

/** @type {import("puppeteer").Configuration} */
module.exports = {
	cacheDirectory: join(tmpdir(), "pixel-towing-puppeteer"),
};
