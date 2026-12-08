import { existsSync } from "node:fs";
import { extname, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { absoluteUrl } from "./src/content/site";
import {
	SITE_ROUTES,
	PERMANENT_REDIRECTS,
	RETIRED_FILE_REDIRECTS,
	NOT_FOUND_PRERENDER_PATH,
	SITE_MANIFEST_FILE,
} from "./src/content/routes";
import { buildLlmsTxt } from "./src/content/llms";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Fail the build on route-table mistakes instead of shipping a broken sitemap. */
function validateRoutes(): void {
	const seen = new Set<string>();
	for (const route of SITE_ROUTES) {
		if (seen.has(route.path)) throw new Error(`Duplicate route in routes.ts: ${route.path}`);
		seen.add(route.path);
		if (!ISO_DATE.test(route.lastmod)) {
			throw new Error(`Route ${route.path} has an invalid lastmod: "${route.lastmod}"`);
		}
	}
	for (const [from, to] of Object.entries(PERMANENT_REDIRECTS)) {
		if (seen.has(from)) throw new Error(`Redirect source is also a live route: ${from}`);
		if (!seen.has(to)) throw new Error(`Redirect target is not a known route: ${from} -> ${to}`);
	}
	validateRetiredFileRedirects();
}

/** A retired file must be gone from public/, and its replacement must be there. */
function validateRetiredFileRedirects(): void {
	const publicFile = (path: string) => resolve("public", path.replace(/^\/+/, ""));
	for (const [from, to] of Object.entries(RETIRED_FILE_REDIRECTS)) {
		if (!extname(from)) throw new Error(`Retired file redirect source is not a file path: ${from}`);
		if (from in PERMANENT_REDIRECTS) throw new Error(`Redirect source is listed twice: ${from}`);
		if (existsSync(publicFile(from))) throw new Error(`Retired file still exists in public/: ${from}`);
		if (!existsSync(publicFile(to))) throw new Error(`Retired file target is not in public/: ${from} -> ${to}`);
	}
}

function buildSitemap(): string {
	const urls = SITE_ROUTES.filter(route => route.indexable)
		.map(
			route =>
				`  <url>\n    <loc>${absoluteUrl(route.path)}</loc>\n    <lastmod>${route.lastmod}</lastmod>\n  </url>`,
		)
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Emits sitemap.xml, llms.txt and the prerender/server manifest from the content modules. */
function siteManifestPlugin(): Plugin {
	return {
		name: "pixel-site-manifest",
		apply: "build",
		buildStart() {
			validateRoutes();
		},
		generateBundle() {
			this.emitFile({ type: "asset", fileName: "sitemap.xml", source: buildSitemap() });
			this.emitFile({ type: "asset", fileName: "llms.txt", source: buildLlmsTxt() });
			this.emitFile({
				type: "asset",
				fileName: SITE_MANIFEST_FILE,
				source: JSON.stringify(
					{
						routes: SITE_ROUTES,
						redirects: { ...PERMANENT_REDIRECTS, ...RETIRED_FILE_REDIRECTS },
						notFoundPath: NOT_FOUND_PRERENDER_PATH,
					},
					null,
					2,
				),
			});
		},
	};
}

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), siteManifestPlugin()],
});
