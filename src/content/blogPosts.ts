/**
 * Blog articles. Pure data so routes.ts can build the sitemap from it; the
 * featured image for each slug lives in blogImages.ts. The posts themselves
 * are in blog/postsPart*.ts, and their shared sources and closing lines in
 * blog/shared.ts.
 */
import type { BlogPost } from "./blog/shared";
import { POSTS_PART_1 } from "./blog/postsPart1";
import { POSTS_PART_2 } from "./blog/postsPart2";

export type { BlogPost };

/** In blog-list order. */
export const BLOG_POSTS = [...POSTS_PART_1, ...POSTS_PART_2] as const;

export type BlogSlug = (typeof BLOG_POSTS)[number]["slug"];

export const findBlogPost = (slug: string | undefined): (typeof BLOG_POSTS)[number] | undefined =>
	BLOG_POSTS.find(post => post.slug === slug);

/**
 * "More Guides" under each article: topical neighbours, chosen so every post
 * is linked from at least one other post (not just the first two in the list).
 */
export const RELATED_POSTS: Record<BlogSlug, readonly BlogSlug[]> = {
	"what-to-do-after-car-accident-brampton": [
		"ontario-towing-laws-driver-rights",
		"car-insurance-towing-coverage-ontario",
		"collision-repair-rental-car-brampton",
	],
	"ontario-towing-laws-driver-rights": [
		"how-to-avoid-predatory-towing-gta",
		"what-to-do-after-car-accident-brampton",
		"car-insurance-towing-coverage-ontario",
	],
	"dead-battery-vs-bad-alternator": [
		"locked-keys-in-car-what-to-do",
		"ontario-towing-laws-driver-rights",
		"how-to-avoid-predatory-towing-gta",
	],
	"how-to-avoid-predatory-towing-gta": [
		"ontario-towing-laws-driver-rights",
		"what-to-do-after-car-accident-brampton",
		"total-loss-vehicle-ontario-guide",
	],
	"car-insurance-towing-coverage-ontario": [
		"what-to-do-after-car-accident-brampton",
		"collision-repair-rental-car-brampton",
		"deductible-waived-collision-repair-brampton",
	],
	"total-loss-vehicle-ontario-guide": [
		"car-insurance-towing-coverage-ontario",
		"oem-vs-aftermarket-parts-collision-repair",
		"what-to-do-after-car-accident-brampton",
	],
	"oem-vs-aftermarket-parts-collision-repair": [
		"deductible-waived-collision-repair-brampton",
		"total-loss-vehicle-ontario-guide",
		"car-insurance-towing-coverage-ontario",
	],
	"deductible-waived-collision-repair-brampton": [
		"oem-vs-aftermarket-parts-collision-repair",
		"car-insurance-towing-coverage-ontario",
		"collision-repair-rental-car-brampton",
	],
	"collision-repair-rental-car-brampton": [
		"car-insurance-towing-coverage-ontario",
		"deductible-waived-collision-repair-brampton",
		"total-loss-vehicle-ontario-guide",
	],
	"locked-keys-in-car-what-to-do": [
		"lost-only-car-key-fob-gta",
		"dead-battery-vs-bad-alternator",
		"ontario-towing-laws-driver-rights",
	],
	"lost-only-car-key-fob-gta": [
		"locked-keys-in-car-what-to-do",
		"dead-battery-vs-bad-alternator",
		"ontario-towing-laws-driver-rights",
	],
};

const WORDS_PER_MINUTE = 200;
const MARKDOWN_LINK_URL = /\]\([^)]*\)/g;
const MARKDOWN_SYNTAX = /[#*[\]]/g;

/** Read time computed from the article body, so it can't drift from the content. */
export const formatReadTime = (content: string): string => {
	const words = content
		.replace(MARKDOWN_LINK_URL, " ")
		.replace(MARKDOWN_SYNTAX, " ")
		.split(/\s+/)
		.filter(word => /\w/.test(word)).length;
	return `${Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))} min read`;
};

/** "2025-01-15" → "January 15, 2025" (UTC, so the day never shifts by timezone). */
export const formatPostDate = (isoDate: string): string =>
	new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-CA", {
		year: "numeric",
		month: "long",
		day: "numeric",
		timeZone: "UTC",
	});
