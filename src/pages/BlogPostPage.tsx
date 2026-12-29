import { useParams, Link } from "react-router-dom";
import { Container, Row, Col, Card, Button, Badge } from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { Phone, Calendar, Clock } from "lucide-react";
import SEO from "../components/SEO";
import Breadcrumbs from "../components/Breadcrumbs";
import NotFound from "./NotFound";
import {
	BLOG_POSTS,
	RELATED_POSTS,
	findBlogPost,
	formatPostDate,
	formatReadTime,
	type BlogSlug,
} from "../content/blogPosts";
import { BLOG_IMAGES } from "../content/blogImages";
import { AUTHOR } from "../content/author";
import { BUSINESS, BUSINESS_REF, DISPATCH_MESSAGE, absoluteUrl } from "../content/site";
import { SERVICE_SLUGS, SERVICE_LINKS, ACCIDENT_RECOVERY, servicePath } from "../content/services";
import { renderInline } from "../utils/renderInline";
import { IMAGE_SIZES, imgAttrs, type SiteImage } from "../assets/images";

const LIST_MARKER = "- ";

interface ContentLine {
	text: string;
	index: number;
}

/** Consecutive "- " lines become one list block; every other line stays on its own. */
type ContentBlock = { kind: "line"; line: ContentLine } | { kind: "list"; items: readonly ContentLine[] };

const groupBlocks = (lines: readonly string[]): readonly ContentBlock[] =>
	lines.reduce<readonly ContentBlock[]>((blocks, text, index) => {
		if (!text.startsWith(LIST_MARKER)) return [...blocks, { kind: "line", line: { text, index } }];
		const item = { text: text.slice(LIST_MARKER.length), index };
		const last = blocks[blocks.length - 1];
		return last?.kind === "list"
			? [...blocks.slice(0, -1), { kind: "list", items: [...last.items, item] }]
			: [...blocks, { kind: "list", items: [item] }];
	}, []);

const renderLine = ({ text, index: key }: ContentLine) => {
	if (text.startsWith("## ")) return <h2 key={key} className="fw-bold mt-5 mb-3 h3">{text.slice(3)}</h2>;
	if (text.startsWith("### ")) return <h3 key={key} className="fw-bold mt-4 mb-2 h5">{text.slice(4)}</h3>;
	if (text.startsWith("---")) return <hr key={key} className="my-4" />;
	if (text.trim() === "") return <div key={key} className="mb-2" />;
	return (
		<p key={key} className="text-secondary lh-lg mb-3">
			{renderInline(text, `p${key}`)}
		</p>
	);
};

const SECTION_BREAK = "\n## ";

/**
 * Splits an article after its first "## " section, so the direct answer comes
 * before the featured image instead of below it.
 */
const splitAfterFirstSection = (content: string): readonly [string, string] => {
	const body = content.trim();
	const second = body.indexOf(SECTION_BREAK, body.startsWith("## ") ? 1 : 0);
	return second === -1 ? [body, ""] : [body.slice(0, second), body.slice(second + 1)];
};

// Minimal markdown-like renderer for the article bodies in blogPosts.ts.
const renderContent = (content: string) =>
	groupBlocks(content.split("\n")).map(block =>
		block.kind === "line" ? (
			renderLine(block.line)
		) : (
			<ul key={`ul${block.items[0].index}`} className="mb-3">
				{block.items.map(item => (
					<li key={item.index} className="mb-2">
						{renderInline(item.text, `li${item.index}`)}
					</li>
				))}
			</ul>
		),
	);

type Post = (typeof BLOG_POSTS)[number];

const dateModifiedOf = (post: Post) => ("dateModified" in post ? post.dateModified : undefined);

const contributorOf = (post: Post) => ("contributor" in post ? post.contributor : undefined);

const buildArticleSchema = (post: Post, pageUrl: string, image: SiteImage) => {
	const dateModified = dateModifiedOf(post);
	const contributor = contributorOf(post);
	return {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		"@id": `${pageUrl}#article`,
		headline: post.title,
		description: post.excerpt,
		image: [absoluteUrl(image.src)],
		// Same @id as the Person on /about and the business founder, so it's one entity.
		author: contributor
			? { "@type": "Organization", name: contributor.name, url: contributor.url }
			: { "@type": "Person", "@id": AUTHOR.schemaId, name: AUTHOR.name, url: AUTHOR.url },
		publisher: BUSINESS_REF,
		datePublished: post.datePublished,
		...(dateModified ? { dateModified } : {}),
		mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
	};
};

const ArticleHeader = ({ post }: { post: Post }) => {
	const dateModified = dateModifiedOf(post);
	const contributor = contributorOf(post);
	const reviewedNote = "reviewedNote" in post ? post.reviewedNote : undefined;
	return (
		<>
			<Badge bg={post.categoryColor} className="rounded-pill mb-3">
				{post.category}
			</Badge>
			<h1 className="fw-bold display-6 mb-3">{post.title}</h1>
			<p className="lead text-muted mb-4">{post.excerpt}</p>
			<div className="d-flex flex-wrap gap-4 text-muted small mb-4 pb-4 border-bottom">
				<span className="d-flex align-items-center gap-1">
					<Calendar size={14} /> Published {formatPostDate(post.datePublished)}
					{dateModified && ` · Updated ${formatPostDate(dateModified)}`}
				</span>
				<span className="d-flex align-items-center gap-1">
					<Clock size={14} /> {formatReadTime(post.content)}
				</span>
				{contributor ? (
					<span>By {contributor.name} (guest post)</span>
				) : (
					<span>
						By <Link to="/about" className="text-muted">{AUTHOR.name}</Link> — Pixel Towing, {AUTHOR.location}
					</span>
				)}
			</div>
			{contributor && <p className="text-muted small fst-italic mb-4">{contributor.disclosure}</p>}
			{reviewedNote && <p className="text-muted small fst-italic mb-4">{reviewedNote}</p>}
		</>
	);
};

const ArticleBody = ({ content, image }: { content: string; image: SiteImage }) => {
	const [answer, rest] = splitAfterFirstSection(content);
	return (
		<Card className="border-0 shadow-sm rounded-4 p-4 p-md-5 mb-5 bg-white">
			{renderContent(answer)}
			<img
				{...imgAttrs(image, IMAGE_SIZES.contentColumn)}
				className="img-fluid rounded-4 shadow-sm my-4 w-100"
				style={{ height: "auto" }}
				loading="lazy"
			/>
			{rest && renderContent(rest)}
		</Card>
	);
};

interface CtaCopy {
	heading: string;
	service?: { to: string; label: string };
}

const DEFAULT_CTA: CtaCopy = { heading: "Need a Tow in Brampton or the GTA?" };
const ACCIDENT_CTA: CtaCopy = {
	heading: "Need an Accident Tow in Brampton or the GTA?",
	service: { to: ACCIDENT_RECOVERY.path, label: ACCIDENT_RECOVERY.anchor },
};

/** The call to action matches what a reader of each guide is most likely to need. */
const CTA_BY_SLUG: Partial<Record<BlogSlug, CtaCopy>> = {
	"locked-keys-in-car-what-to-do": {
		heading: "Locked Out in Brampton or the GTA?",
		service: { to: servicePath("lockout"), label: SERVICE_LINKS.lockout.anchor },
	},
	"lost-only-car-key-fob-gta": {
		heading: "Lost Your Only Key and Need a Tow?",
		service: { to: servicePath("vehicle-transport"), label: SERVICE_LINKS["vehicle-transport"].anchor },
	},
	"dead-battery-vs-bad-alternator": {
		heading: "Need a Battery Boost?",
		service: { to: servicePath("jump-start"), label: SERVICE_LINKS["jump-start"].anchor },
	},
	"total-loss-vehicle-ontario-guide": {
		heading: "Need a Written-Off Car Moved or Scrapped?",
		service: { to: servicePath("scrap-car-removal"), label: SERVICE_LINKS["scrap-car-removal"].anchor },
	},
	"what-to-do-after-car-accident-brampton": ACCIDENT_CTA,
	"car-insurance-towing-coverage-ontario": ACCIDENT_CTA,
	"collision-repair-rental-car-brampton": ACCIDENT_CTA,
	"deductible-waived-collision-repair-brampton": ACCIDENT_CTA,
	"oem-vs-aftermarket-parts-collision-repair": ACCIDENT_CTA,
};

const ArticleCta = ({ slug }: { slug: BlogSlug }) => {
	const cta = CTA_BY_SLUG[slug] ?? DEFAULT_CTA;
	return (
		<Card className="border-0 rounded-4 text-white p-4 mb-5" style={{ background: "linear-gradient(135deg, #1e293b, #1e3a8a)" }}>
			<Row className="align-items-center">
				<Col md={8}>
					<h2 className="h3 fw-bold mb-1">{cta.heading}</h2>
					<p className="text-white-50 mb-0">{DISPATCH_MESSAGE.full}</p>
					{cta.service && (
						<Link to={cta.service.to} className="text-warning small fw-medium d-inline-block mt-2">
							{cta.service.label} →
						</Link>
					)}
				</Col>
				<Col md={4} className="text-md-end mt-3 mt-md-0">
					<Button
						href={BUSINESS.phoneHref}
						variant="warning"
						size="lg"
						className="fw-bold rounded-pill px-4"
						data-cta="blog-call"
					>
						<Phone size={18} className="me-2" /> Call {BUSINESS.phoneDisplay}
					</Button>
				</Col>
			</Row>
		</Card>
	);
};

const RelatedPosts = ({ currentSlug }: { currentSlug: BlogSlug }) => (
	<>
		<h2 className="h3 fw-bold mb-4">More Guides</h2>
		<Row className="g-4">
			{RELATED_POSTS[currentSlug]
				.map(slug => BLOG_POSTS.find(p => p.slug === slug))
				.filter(related => related !== undefined)
				.map(related => (
					<Col key={related.slug} md={4}>
						<Card className="border-0 shadow-sm h-100 rounded-4">
							<Card.Body className="p-4">
								<Badge bg={related.categoryColor} className="rounded-pill mb-2 small">
									{related.category}
								</Badge>
								<h3 className="fw-bold h6">
									<Link to={`/blog/${related.slug}`} className="text-dark stretched-link">
										{related.title}
									</Link>
								</h3>
							</Card.Body>
						</Card>
					</Col>
				))}
		</Row>
	</>
);

const ServiceLinks = () => (
	<div className="mt-5 p-4 bg-white rounded-4 shadow-sm">
		<h2 className="h6 fw-bold text-muted text-uppercase mb-3">Our Services</h2>
		<div className="d-flex flex-wrap gap-2">
			<Link to={ACCIDENT_RECOVERY.path} className="btn btn-sm btn-outline-secondary rounded-pill">
				{ACCIDENT_RECOVERY.anchor}
			</Link>
			{SERVICE_SLUGS.map(serviceSlug => (
				<Link key={serviceSlug} to={servicePath(serviceSlug)} className="btn btn-sm btn-outline-secondary rounded-pill">
					{SERVICE_LINKS[serviceSlug].anchor}
				</Link>
			))}
		</div>
	</div>
);

const BlogPostPage = () => {
	const { slug } = useParams<{ slug: string }>();
	const post = findBlogPost(slug);
	if (!post) return <NotFound />;

	const pageUrl = absoluteUrl(`/blog/${post.slug}`);
	const image = BLOG_IMAGES[post.slug];

	return (
		<div style={{ paddingTop: "76px" }} className="bg-light">
			<SEO title={post.metaTitle} description={post.excerpt} canonical={pageUrl} type="article" image={image.src} imageAlt={image.alt} />
			<Helmet>
				<script type="application/ld+json">{JSON.stringify(buildArticleSchema(post, pageUrl, image))}</script>
			</Helmet>
			<Breadcrumbs
				trail={[{ name: "Home", to: "/" }, { name: "Blog", to: "/blog" }, { name: post.title }]}
				currentUrl={pageUrl}
			/>
			<Container className="py-5">
				<Row className="justify-content-center">
					<Col lg={8}>
						<ArticleHeader post={post} />
						<ArticleBody content={post.content} image={image} />
						<ArticleCta slug={post.slug} />
						<RelatedPosts currentSlug={post.slug} />
						<ServiceLinks />
					</Col>
				</Row>
			</Container>
		</div>
	);
};

export default BlogPostPage;
