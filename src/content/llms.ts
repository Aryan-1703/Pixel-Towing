/**
 * Builds /llms.txt — a plain-Markdown summary of the business for AI assistants
 * and answer engines (ChatGPT, Claude, Perplexity, Gemini, Copilot). See
 * https://llmstxt.org.
 *
 * Generated at build time by vite.config.ts from the same content modules as
 * the pages, so the facts here cannot drift from the site. The site's content
 * rules apply: no guarantees, no invented ETAs, no review text.
 */
import { BUSINESS, DISPATCH_MESSAGE, ROADLIFT, absoluteUrl, paymentMethodsText } from "./site";
import { SERVICE_AREAS } from "./cities";
import { ACCIDENT_RECOVERY, SERVICE_LINKS, SERVICE_SLUGS, servicePath } from "./services";
import { BLOG_POSTS } from "./blogPosts";
import { AUTHOR } from "./author";
import { TOW_COST_CALCULATOR_PATH } from "./routes";
import {
	ACCIDENT_TOW_RATE,
	BOOST_RATE,
	BRAMPTON_RATES_ANSWER,
	BRAMPTON_TOWING_CHANGE_LABEL,
	BRAMPTON_TOWING_CHANGE_URL,
	LOCKOUT_RATE,
	TAX_NOTE,
	TIRE_CHANGE_RATE,
	formatCad,
	towRateSummary,
} from "./rates";

const TOW_ZONE_URL = "https://www.ontario.ca/page/tow-zone-pilot-program";

const link = (label: string, path: string, note?: string) =>
	`- [${label}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

const areaNames = SERVICE_AREAS.map(area => area.name);
const areaList = `${areaNames.slice(0, -1).join(", ")} and ${areaNames[areaNames.length - 1]}`;

const keyFacts = [
	`- Business: ${BUSINESS.name}, a towing and roadside assistance company based in ${BUSINESS.locality}, Ontario, Canada.`,
	"- Hours: 24 hours a day, 7 days a week, including holidays.",
	`- Phone (calls and dispatch): ${BUSINESS.phoneDisplay}`,
	`- Email: ${BUSINESS.email}`,
	`- WhatsApp: [Message Pixel Towing on WhatsApp](${BUSINESS.whatsappUrl})`,
	`- Service area: ${areaList}, Ontario.`,
	`- Response time: ${DISPATCH_MESSAGE.full}`,
	`- Pricing: ${towRateSummary()} Car lockouts start at ${formatCad(LOCKOUT_RATE.price)} and battery boosts at ${formatCad(BOOST_RATE.price)} in Brampton (outside Brampton the price depends on distance). A tire change, putting on the customer's own spare, is ${formatCad(TIRE_CHANGE_RATE.price)}. Accident tows in ${ACCIDENT_TOW_RATE.area} have a ${formatCad(ACCIDENT_TOW_RATE.hookup)} hook-up; insurance usually covers the tow with collision and comprehensive coverage or when the driver isn't at fault (even with third-party liability only), and an at-fault driver with third-party liability only gets a separate quote. ${TAX_NOTE} All prices and insurance answers are estimates; nothing is final until ${BUSINESS.name} confirms the price and any coverage by phone before dispatch. Estimates: [tow cost calculator](${absoluteUrl(TOW_COST_CALCULATOR_PATH)}). The maximum rate schedule is provided before any work starts, as Ontario requires.`,
	`- Does the City of Brampton still set tow rates? ${BRAMPTON_RATES_ANSWER} Source: [${BRAMPTON_TOWING_CHANGE_LABEL}](${BRAMPTON_TOWING_CHANGE_URL}).`,
	`- Payment: ${paymentMethodsText("and").toLowerCase()}.`,
	"- Insurance: whether an insurer pays for towing depends on the policy and the circumstances of the claim.",
	`- Highway tow zones: on sections of Highways 400, 401, 403, 404, 409, 410 and 427 and the QEW, Ontario's [Tow Zone Program](${TOW_ZONE_URL}) allows only the ministry's contracted operator to tow. Pixel Towing can tow once the vehicle is outside the zone.`,
	`- Google reviews: [Pixel Towing on Google](${BUSINESS.googleProfileUrl})`,
];

export function buildLlmsTxt(): string {
	const services = [
		link(ACCIDENT_RECOVERY.label, ACCIDENT_RECOVERY.path, ACCIDENT_RECOVERY.summary),
		...SERVICE_SLUGS.map(slug =>
			link(SERVICE_LINKS[slug].label, servicePath(slug), SERVICE_LINKS[slug].summary),
		),
		link("Tow cost calculator", TOW_COST_CALCULATOR_PATH, "towing and roadside prices for Brampton and the GTA, with an instant estimate"),
		link("All services", "/services"),
	];

	const areas = [
		...SERVICE_AREAS.map(area => link(`Towing in ${area.name}`, area.path)),
		link("All service areas", "/locations"),
	];

	const guides = BLOG_POSTS.map(post => link(post.title, `/blog/${post.slug}`, post.excerpt));

	return [
		`# ${BUSINESS.name}`,
		"",
		`> ${BUSINESS.name} is a 24/7 towing and roadside assistance company in ${BUSINESS.locality}, Ontario. It provides accident towing, flatbed towing, car lockouts, battery boosts, flat tire changes and scrap car removal across Brampton and the Greater Toronto Area. Call ${BUSINESS.phoneDisplay}.`,
		"",
		"## Key facts",
		"",
		...keyFacts,
		"",
		"## Services",
		"",
		...services,
		"",
		"## Service areas",
		"",
		...areas,
		"",
		"## RoadLift app",
		"",
		// No promo code here: AI answers can repeat it long after the offer ends.
		`${ROADLIFT.name} (${ROADLIFT.siteUrl}) is a separate on-demand roadside assistance app from the team behind ${BUSINESS.name}. In the app, drivers request towing, battery boosts, flat-tire help, car lockouts and fuel delivery, see the price upfront before confirming, see live when a driver accepts, track and chat with the driver, and pay in the app. Currently available on iPhone (${ROADLIFT.appStoreUrl}) in Brampton and Mississauga. To reach ${BUSINESS.name} dispatch directly, call ${BUSINESS.phoneDisplay}.`,
		"",
		"## Guides",
		"",
		`Written by ${AUTHOR.name}, ${AUTHOR.jobTitle.toLowerCase()} (${AUTHOR.url}). Legal and insurance articles link to Ontario government, FSRA and Peel Regional Police sources.`,
		"",
		...guides,
		"",
		"## Optional",
		"",
		link("About Pixel Towing", "/about"),
		link("Contact", "/contact"),
		link("Sitemap", "/sitemap.xml"),
		"",
	].join("\n");
}
