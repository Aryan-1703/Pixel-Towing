/**
 * Shared by the blog post files: the post shape, official source URLs and the
 * standard closing lines. Legal and insurance statements must link to the
 * official source and keep three things separate: towing rights (TSSEA),
 * insurance/repair choices (policy wording + FSRA), and collision reporting
 * (HTA + local police).
 */
import { ACCIDENT_TOW_RATE, formatCad } from "../rates";

/** An outside business that wrote a guest post; it replaces the owner in the byline and Article schema. */
export interface Contributor {
	name: string;
	url: string;
	/** Shown under the byline, so readers know about the arrangement. */
	disclosure: string;
}

export interface BlogPost {
	slug: string;
	title: string;
	metaTitle: string;
	excerpt: string;
	category: string;
	categoryColor: string;
	datePublished: string;
	dateModified?: string;
	reviewedNote?: string;
	contributor?: Contributor;
	content: string;
}

export const SOURCES = {
	ontarioTowRights: "https://www.ontario.ca/page/know-your-rights-when-getting-tow",
	ontarioTowRequirements: "https://www.ontario.ca/page/towing-and-vehicle-storage-requirements",
	ontarioTowCertificate: "https://www.ontario.ca/page/get-towing-vehicle-storage-certificate",
	ontarioTowZones: "https://www.ontario.ca/page/tow-zone-pilot-program",
	mtoOperatorLookup: "https://www.clientinformation.mto.gov.on.ca",
	peelCollisionReporting:
		"https://www.peelpolice.ca/reporting-records/report-a-crime-or-incident/collision-reporting/",
	fsraClaims:
		"https://www.fsrao.ca/consumers/auto-insurance/protect-yourself/after-accident-understanding-claims-process",
	/** FSRA's printable claims booklet (carries over FSCO-era wording). */
	fsraClaimsBooklet: "https://www.fsrao.ca/media/7386/download",
	/** Archived tip sheet first published by FSCO, FSRA's predecessor, in 2017. */
	fscoTowScams: "https://www.fsrao.ca/media/7511/download",
	fsraOpcf43: "https://www.fsrao.ca/opcf-43-removing-depreciation-deduction",
	fsraRepairBillingPenalty:
		"https://www.fsrao.ca/announcements/fsra-imposes-administrative-penalties-and-compliance-order-against-1843538-ontario-inc-carrying-business-mclaren-collision-and-fady-warda",
	/** O. Reg. 56/25 raised the minor-accident limit in Reg. 664 from $2,000 to $5,000. */
	minorAccidentRegulation: "https://www.ontario.ca/laws/regulation/r25056",
	vehicleBranding: "https://www.ontario.ca/page/mandatory-vehicle-branding-program",
	compulsoryInsuranceAct: "https://www.ontario.ca/laws/statute/90c25",
	towOperatorRegulation: "https://www.ontario.ca/laws/regulation/r23167",
	/** Transport Canada's winter vehicle check-up, incl. the battery and charging system (modified 2025-10-06). */
	transportCanadaWinterVehicle:
		"https://tc.canada.ca/en/road-transportation/stay-safe-when-driving/winter-driving/preparing-your-vehicle-winter",
} as const;

/** Closing price line for the collision articles: the price only, never a coverage promise. */
export const ACCIDENT_PRICE_LINE = `Our accident tow hook-up in ${ACCIDENT_TOW_RATE.area} is ${formatCad(ACCIDENT_TOW_RATE.hookup)}, an estimate before HST. See all our prices on the [tow cost calculator](/tow-cost-calculator). Nothing is final until we confirm the price, and any insurance coverage, with you by phone.`;

export const REVIEWED_2026_09 = "Reviewed September 2026 against current Ontario government, FSRA and Peel Regional Police guidance.";
export const REVIEWED_2026_11 = "Reviewed November 2026 against current Ontario government and FSRA guidance.";
export const REVIEWED_2026_12_TRANSPORT_CANADA = "Reviewed December 2026 against Transport Canada's winter vehicle guidance.";
export const REVIEWED_2026_11_PEEL =
	"Reviewed November 2026 against current Ontario government, FSRA and Peel Regional Police guidance.";
