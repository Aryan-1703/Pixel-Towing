/**
 * Where Puppeteer keeps the browser the prerender uses (scripts/prerender.mjs).
 * Read by both `puppeteer browsers install` (postbuild) and puppeteer.launch().
 *
 * The OS temp folder, not the default ~/.cache/puppeteer: Railway's build cache
 * kept a half-installed /root/.cache/puppeteer/chrome-headless-shell folder
 * (folder present, executable missing), and Puppeteer refuses to install over
 * it, which failed the 2026-12-08 deploy. A build container's temp folder
 * starts empty and is not copied into the deployed image; on a dev machine it
 * persists, so the browser downloads once.
 */
const { join } = require("node:path");
const { tmpdir } = require("node:os");

/** @type {import("puppeteer").Configuration} */
module.exports = {
	cacheDirectory: join(tmpdir(), "pixel-towing-puppeteer"),
};
