/**
 * Counts taps on phone-call links, the site's conversion. One delegated
 * listener covers every tel: link: the navbar icon, the sticky bar, hero
 * buttons and in-text numbers. The link's data-cta names the placement.
 *
 * Each tap sends { cta, path } with navigator.sendBeacon to server.mjs
 * (server/callTap.mjs), which logs one "call_tap" line. A beacon survives the
 * page handing off to the phone app. No cookies or third-party scripts.
 */

/** Must match CALL_TAP_PATH in server/callTap.mjs (tests/call-tap.test.mjs checks it). */
export const CALL_TAP_ENDPOINT = "/api/call-tap";
const TEL_LINK_SELECTOR = 'a[href^="tel:"]';

/**
 * Placement for tel: links without a data-cta (footer columns, in-text numbers):
 * the page region they sit in. Coarser than a data-cta, but still separates the
 * navbar and footer from the page body.
 */
const untaggedPlacement = (link: Element): string => {
	if (link.closest("nav")) return "untagged-navbar";
	if (link.closest("footer")) return "untagged-footer";
	return "untagged-page";
};

const reportCallTap = (event: MouseEvent): void => {
	if (!(event.target instanceof Element)) return;
	const link = event.target.closest<HTMLAnchorElement>(TEL_LINK_SELECTOR);
	if (!link) return;

	const cta = link.dataset.cta ?? untaggedPlacement(link);
	const body = JSON.stringify({ cta, path: window.location.pathname });
	// sendBeacon returns false when the browser won't queue the beacon. The call
	// itself still goes through, so a lost count is acceptable and not shown.
	navigator.sendBeacon(CALL_TAP_ENDPOINT, body);
};

/** Installs the listener once at startup. Returns a function that removes it. */
export const installCallTapTracking = (): (() => void) => {
	if (typeof navigator.sendBeacon !== "function") return () => undefined;
	// Capture phase: still counts taps whose handlers stop propagation.
	document.addEventListener("click", reportCallTap, { capture: true });
	return () => document.removeEventListener("click", reportCallTap, { capture: true });
};
