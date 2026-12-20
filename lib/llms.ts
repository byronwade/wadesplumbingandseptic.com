import type { ContentDocument } from "@/lib/content"
import { guideCategorySlugs } from "@/lib/guide-categories"
import {
	bookFreeQuoteLine,
	factsPagePath,
	notOfferedSummary,
	quotesSummary,
	septicSummary,
	servedTowns,
	servicesSummary,
} from "@/lib/public-facts"
import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicChannel,
} from "@/lib/leaks-and-logic"
import { crawlerDisallow } from "@/lib/robots"
import { serviceCategorySlugs } from "@/lib/service-categories"
import { siteConfig } from "@/lib/site"

export const LLMS_FULL_PATH = "/llms-full.txt"
export const LLMS_TXT_PATH = "/llms.txt"
/**
 * Assistants fetch one file at a time. Each llms-full file (the hub and every
 * section file) must stay under this cap, with at least
 * `LLMS_FULL_MIN_HEADROOM_BYTES` free, so a new blog post cannot silently drop
 * or break the export.
 */
export const LLMS_FULL_MAX_BYTES = 1_600_000
export const LLMS_FULL_MIN_HEADROOM_BYTES = 100_000

export const LLMS_FULL_ABOUT_PATH = "/llms-full-about.txt"
export const LLMS_FULL_GLOSSARY_PATH = "/llms-full-glossary.txt"
export const LLMS_FULL_BLOG_PATH = "/llms-full-blog.txt"
export const LLMS_FULL_TOWNS_PATH = "/llms-full-towns.txt"
export const LLMS_FULL_GUIDES_PATH = "/llms-full-guides.txt"
export const LLMS_FULL_SERVICES_PATH = "/llms-full-services.txt"

/** Page-body files linked from llms.txt and the llms-full hub. */
export const llmsFullSectionFiles = [
	{
		id: "about",
		path: LLMS_FULL_ABOUT_PATH,
		title: "About, policies, and key pages",
		summary:
			"Company story, service hubs, category archives, FAQ, contact, and service areas.",
	},
	{
		id: "glossary",
		path: LLMS_FULL_GLOSSARY_PATH,
		title: "Glossary",
		summary: "Plumbing and septic term pages for Santa Cruz County.",
	},
	{
		id: "blog",
		path: LLMS_FULL_BLOG_PATH,
		title: "Expert Tips",
		summary: "Recent and remaining Expert Tips guides.",
	},
	{
		id: "towns",
		path: LLMS_FULL_TOWNS_PATH,
		title: "Town guides",
		summary: "Santa Cruz County town hubs.",
	},
	{
		id: "guides",
		path: LLMS_FULL_GUIDES_PATH,
		title: "Homeowner and local service guides",
		summary: "Compare pages, the maintenance guide, and city service pages.",
	},
	{
		id: "services",
		path: LLMS_FULL_SERVICES_PATH,
		title: "Services",
		summary: "Every plumbing and septic service page.",
	},
] as const

export type LlmsFullSectionId = (typeof llmsFullSectionFiles)[number]["id"]

/** Hub plus every section file. Served publicly; not listed in sitemap.xml. */
export function llmsFullFilePaths() {
	return [LLMS_FULL_PATH, ...llmsFullSectionFiles.map((file) => file.path)]
}

/** All llms text files: the short index plus every full-text file. */
export function llmsIndexFilePaths() {
	return [LLMS_TXT_PATH, ...llmsFullFilePaths()]
}

export function llmsFullSectionListingLines() {
	return llmsFullSectionFiles.map((file) =>
		llmsLinkLine(file.title, `${siteConfig.url}${file.path}`, file.summary),
	)
}

export function llmsFullByteLength(body: string) {
	return Buffer.byteLength(body, "utf8")
}

/** Fail when a file is over the cap or too close to it for a new post. */
export function llmsFullByteIssues(path: string, body: string) {
	const bytes = llmsFullByteLength(body)
	const issues: string[] = []
	if (bytes >= LLMS_FULL_MAX_BYTES) {
		issues.push(`${path} is ${bytes} bytes; stay under ${LLMS_FULL_MAX_BYTES}`)
	}
	const headroom = LLMS_FULL_MAX_BYTES - bytes
	if (headroom < LLMS_FULL_MIN_HEADROOM_BYTES) {
		issues.push(
			`${path} has ${headroom} bytes of headroom; need at least ${LLMS_FULL_MIN_HEADROOM_BYTES}`,
		)
	}
	return issues
}

export function llmsTextResponse(body: string) {
	return new Response(body, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600, s-maxage=86400",
		},
	})
}

const STATIC_HREF =
	/\.(?:webp|png|jpe?g|gif|svg|pdf|txt|vcf|webmanifest|mp4|xml|css|js)$/i

/** Asset and crawler files that llms copies may name without a sitemap HTML row. */
export function isStaticSitePath(pathname: string) {
	return STATIC_HREF.test(pathname)
}

/** Newest Expert Tips posts listed in llms.txt and the blog section file. */
export const RECENT_GUIDE_COUNT = 8

function normalizeSitePath(pathname: string) {
	if (!pathname || pathname === "/") return "/"
	const withSlash = pathname.startsWith("/") ? pathname : `/${pathname}`
	return withSlash.replace(/\/+$/, "") || "/"
}

/** Public markdown copy of an HTML page: `/facts` to `/facts.md`, home to `/index.md`. */
export function markdownPathname(pathname: string) {
	const normalized = normalizeSitePath(pathname)
	return normalized === "/" ? "/index.md" : `${normalized}.md`
}

export function markdownPageUrl(pathname: string) {
	return `${siteConfig.url}${markdownPathname(pathname)}`
}

/** Map a `.md` listing URL back to the HTML path the sitemap advertises. */
export function htmlPathnameFromMarkdown(pathname: string) {
	const normalized = normalizeSitePath(pathname)
	if (normalized === "/index.md") return "/"
	if (normalized.endsWith(".md")) return normalized.slice(0, -3) || "/"
	return normalized
}

type RecentGuideSource = {
	slug: string
	date?: string
	updated?: string
	noindex?: boolean
}

function compareGuides<T extends RecentGuideSource>(left: T, right: T) {
	const byDate = (right.date ?? "").localeCompare(left.date ?? "")
	if (byDate !== 0) return byDate
	const byUpdated = (right.updated ?? right.date ?? "").localeCompare(
		left.updated ?? left.date ?? "",
	)
	if (byUpdated !== 0) return byUpdated
	return left.slug.localeCompare(right.slug)
}

/** Every indexable Expert Tips post, newest first. */
export function selectIndexableGuides<T extends RecentGuideSource>(
	posts: T[],
): T[] {
	return [...posts].filter((post) => !post.noindex).sort(compareGuides)
}

/**
 * Newest indexable posts by published date. llms files read this instead of a
 * handwritten slug list so a new guide cannot ship without appearing there.
 */
export function selectRecentGuides<T extends RecentGuideSource>(
	posts: T[],
	limit = RECENT_GUIDE_COUNT,
): T[] {
	return selectIndexableGuides(posts).slice(0, limit)
}

/**
 * Existing pages copied in full into llms-full.txt under Key pages. Company
 * story, policy, and hub pages live under About and policies instead.
 */
export const llmsFullPageSlugs = ["faq", "contact", "service-areas"] as const

/**
 * Company story, service hubs, and policy pages copied from markdown twins
 * into llms-full.txt under "# About and policies". Testimonials is included
 * because the live page links Google and states it does not publish ratings
 * or review counts; it quotes no reviews. Careers and rebates are crawlable
 * HTML; the rebates page describes possible programs, not confirmed current
 * offers. Privacy, terms, and promotions stay out of the full-text copy.
 * Privacy and terms remain listed in llms.txt.
 */
export const llmsFullAboutPathnames: readonly string[] = [
	"/about-us",
	"/services",
	...serviceCategorySlugs.map((slug) => `/service-category/${slug}`),
	"/warranties",
	"/financing",
	"/insurance-claims",
	"/septic-solutions",
	"/testimonials",
	"/leaks-and-logic",
	"/careers",
	"/careers/licensed-plumber",
	"/careers/septic-system-installer",
	"/careers/customer-service-representative",
	"/rebates",
]

/** Category archives copied as title-plus-links (guide bodies are already inlined). */
export const llmsFullCategoryArchivePathnames: readonly string[] =
	guideCategorySlugs.map((slug) => `/category/${slug}`)

/**
 * Homeowner compare and maintenance pages copied into llms-full.txt. Unique
 * narrative, FAQs, and Sources stay; Related services lists and closing CTAs
 * are dropped so the 1.6 MB cap still holds after a deep refresh.
 */
export const llmsFullHomeownerGuidePathnames = [
	"/compare/conventional-vs-engineered-septic",
	"/compare/hydro-jetting-vs-snaking",
	"/compare/repair-vs-replace-water-heater",
	"/compare/tank-vs-tankless-water-heater",
	"/compare/copper-vs-pex-repiping",
	"/compare/trenchless-vs-open-trench-sewer-replacement",
	"/maintenance-guide",
] as const

/** First sentence of a description, for one-line llms listings. */
export function oneLineSummary(text: string) {
	const normalized = text.replace(/\s+/g, " ").trim()
	if (!normalized) return ""
	const match = normalized.match(/^.+?[.](?=\s|$)/)
	return (match?.[0] ?? normalized).trim()
}

export function llmsLinkLine(title: string, url: string, description?: string) {
	const summary = description ? oneLineSummary(description) : ""
	return summary ? `- [${title}](${url}): ${summary}` : `- [${title}](${url})`
}

/** Markdown list href from an llms.txt file-list line. */
export function llmsListingHref(line: string) {
	const match = line.match(/^\s*-\s+\[[^\]]+\]\(([^)\s]+)\)/)
	if (!match?.[1]) return null
	return match[1].replace(/[#?].*$/, "")
}

/**
 * Keep the first listing of each URL. Best/Recent sections call this first so
 * a featured link is not repeated later in Guides or Important pages.
 */
export function rememberLlmsListings(lines: string[], listed: Set<string>) {
	const kept: string[] = []
	for (const line of lines) {
		if (!line.trim()) continue
		const href = llmsListingHref(line)
		if (href) {
			if (listed.has(href)) continue
			listed.add(href)
		}
		kept.push(line)
	}
	return kept
}

/** Listing URLs that appear more than once in an llms.txt body. */
export function duplicateLlmsListingHrefs(body: string) {
	const counts = new Map<string, number>()
	for (const line of body.split("\n")) {
		const href = llmsListingHref(line)
		if (!href) continue
		counts.set(href, (counts.get(href) ?? 0) + 1)
	}
	return [...counts.entries()]
		.filter(([, count]) => count > 1)
		.map(([href]) => href)
		.sort()
}

/** Site paths named in an llms file, including Source: lines and markdown links. */
export function extractLlmsSitePaths(body: string, origin = siteConfig.url) {
	const paths = new Set<string>()
	const escaped = origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
	const pattern = new RegExp(`${escaped}[^\\s)>\\]"']*`, "g")
	for (const [raw] of body.matchAll(pattern)) {
		const cleaned = raw.replace(/[#?].*$/, "").replace(/[.,;:]+$/, "")
		const pathname = cleaned.slice(origin.length) || "/"
		if (pathname) paths.add(pathname)
	}
	return paths
}

/** Opening block shared by llms.txt and llms-full.txt, built from siteConfig. */
export function llmsBusinessSummary() {
	return `# ${siteConfig.name}

> ${siteConfig.description}

Website: ${siteConfig.url}
Phone: ${siteConfig.phone}
Email: ${siteConfig.email}
Address: ${siteConfig.address.display}
Hours: ${siteConfig.hours}
Pricing: ${siteConfig.pricing}
Quotes: ${quotesSummary}
License: ${siteConfig.licenses}
Service area: ${siteConfig.serviceArea}
Towns: ${servedTowns().join(", ")}
Services: ${servicesSummary}
Septic: ${septicSummary}
Not offered: ${notOfferedSummary}
Book a free quote: ${bookFreeQuoteLine()}
Google Business Profile: ${siteConfig.googleBusinessUrl}
Google reviews: ${siteConfig.googleReviewUrl}
Facts: ${siteConfig.url}${factsPagePath}
Leaks & Logic: ${siteConfig.url}${LEAKS_AND_LOGIC_PATH} (${leaksAndLogicChannel.url})
Markdown copies: same URL with .md appended (home is /index.md)
Base URL: ${siteConfig.url}/`
}

/** Nest page headings one level under the section title. */
function demoteHeadings(markdown: string) {
	return markdown.replace(/^#{1,5} /gm, (heading) => `#${heading}`)
}

/**
 * Town-hub H2s that repeat on every page: FAQ, citations, nearby lists, and
 * the closing CTA. Unique local copy (intro, plumbing, permits, septic,
 * weather) is everything else.
 */
export function isLlmsFullTownBoilerplateHeading(heading: string) {
	const title = heading.trim()
	if (title === "Questions people ask") return true
	if (title === "Frequently Asked Questions") return true
	if (title === "Sources") return true
	if (title === "Nearby communities we serve") return true
	if (title.startsWith("Services Wade's provides")) return true
	if (title.startsWith("Serving ")) return true
	return false
}

/** Drop matching `##` sections, keeping the preamble and remaining headings. */
export function dropMarkdownH2Sections(
	markdown: string,
	shouldDrop: (heading: string) => boolean,
) {
	const parts = markdown.split(/(?=^## )/m)
	const kept: string[] = []
	for (const part of parts) {
		const heading = part.match(/^##[ \t]+(.+?)\s*$/m)?.[1]
		if (heading && shouldDrop(heading)) continue
		kept.push(part)
	}
	return kept.join("").replace(/\n{3,}/g, "\n\n")
}

/** Unique town-hub narrative: intro, plumbing, permits, septic, terrain. */
export function townHubNarrativeMarkdown(content: string) {
	return dropMarkdownH2Sections(
		content,
		isLlmsFullTownBoilerplateHeading,
	).trim()
}

/**
 * City × service H2s that repeat on every page, plus the short Common issues
 * list already restated in the unique local copy and FAQs. Unique local
 * narrative, unique FAQs, and Sources stay in llms-full.txt.
 */
export function isLlmsFullCityServiceBoilerplateHeading(heading: string) {
	const title = heading.trim()
	if (title === "Nearby towns") return true
	if (title === "Common issues") return true
	return false
}

/**
 * Opening answer-first paragraph that repeats on every city × service twin.
 * The unique localAngle and localDetail that follow are kept.
 */
export function dropCityServiceAnswerFirstPreamble(markdown: string) {
	return markdown
		.replace(/^Wade's Plumbing & Septic provides .+\n+/m, "")
		.replace(/\n{3,}/g, "\n\n")
}

/**
 * Default city-service FAQ items that only restate coverage or the quote CTA.
 * Authored local FAQs stay.
 */
export function isLlmsFullCityServiceBoilerplateFaq(question: string) {
	const title = question.trim()
	if (title === "How do I get a free quote?") return true
	if (/^Does Wade's Plumbing & Septic provide /i.test(title)) return true
	if (/^What .+ issues come up in /i.test(title)) return true
	return false
}

/** Drop matching `###` sections, keeping the preamble and remaining headings. */
export function dropMarkdownH3Sections(
	markdown: string,
	shouldDrop: (heading: string) => boolean,
) {
	const parts = markdown.split(/(?=^### )/m)
	const kept: string[] = []
	for (const part of parts) {
		const heading = part.match(/^###[ \t]+(.+?)\s*$/m)?.[1]
		if (heading && shouldDrop(heading)) continue
		kept.push(part)
	}
	return kept.join("").replace(/\n{3,}/g, "\n\n")
}

/**
 * City × service copy for llms-full.txt: unique local narrative, unique FAQs,
 * and Sources, without Nearby towns lists or generic quote/coverage FAQs.
 */
export function cityServiceNarrativeMarkdown(markdown: string) {
	return dropCityServiceAnswerFirstPreamble(
		dropMarkdownH3Sections(
			dropMarkdownH2Sections(markdown, isLlmsFullCityServiceBoilerplateHeading),
			isLlmsFullCityServiceBoilerplateFaq,
		),
	).trim()
}

/**
 * One city × service page for llms-full.txt. Uses the markdown-twin body and
 * drops Nearby towns, Common issues, the repeated answer-first opening, and
 * generic coverage/quote FAQs so the 1.6 MB cap still holds. HTML pages and
 * .md twins keep those sections.
 */
export function llmsFullCityServiceSection(twinBody: string) {
	return llmsFullFromMarkdownTwin(cityServiceNarrativeMarkdown(twinBody))
}

/**
 * Glossary term H2s that only repeat links already in the hub, services, and
 * other term pages. Definition, Santa Cruz County, and Homeowner tip stay.
 */
export function isLlmsFullGlossaryBoilerplateHeading(heading: string) {
	const title = heading.trim()
	if (title === "Related services") return true
	if (title === "Related terms") return true
	return false
}

/** Term-page narrative for llms-full.txt, without duplicated related lists. */
export function glossaryTermNarrativeMarkdown(markdown: string) {
	return dropMarkdownH2Sections(
		markdown,
		isLlmsFullGlossaryBoilerplateHeading,
	).trim()
}

/**
 * One glossary term for llms-full.txt. Uses the markdown-twin body (title,
 * Source, lead, also-known-as, definition, local context, homeowner tip) and
 * drops Related services / Related terms so the 1.6 MB cap still holds.
 */
export function llmsFullGlossaryTermSection(twinBody: string) {
	return llmsFullFromMarkdownTwin(glossaryTermNarrativeMarkdown(twinBody))
}

/**
 * H2s that repeat on compare, maintenance, septic-solutions, service,
 * and Expert Tips pages: related-link lists and the closing Serving / quote
 * CTA. Unique narrative, FAQs, and Sources stay in llms-full.txt.
 */
export function isLlmsFullRepeatedBoilerplateHeading(heading: string) {
	const title = heading.trim()
	if (title === "Related services") return true
	if (title === "Related guides") return true
	if (title === "Serving Santa Cruz County, CA") return true
	if (title.startsWith("Ready for a free quote")) return true
	if (title === "Request a free quote") return true
	if (title.startsWith("Serving ")) return true
	return false
}

/** Unique guide or service copy for llms-full.txt, without repeated lists. */
export function repeatedBoilerplateNarrativeMarkdown(markdown: string) {
	return dropMarkdownH2Sections(
		markdown,
		isLlmsFullRepeatedBoilerplateHeading,
	).trim()
}

/**
 * Drop standalone markdown images from llms-full copies. Assistants fetch the
 * text file; HTML and `.md` twins keep the images.
 */
export function stripMarkdownImages(markdown: string) {
	return markdown
		.replace(/^!\[[^\]]*\]\([^)]+\)\s*$/gm, "")
		.replace(/\n{3,}/g, "\n\n")
}

/**
 * Service H2s that repeat across the catalog. Unique narrative and FAQs stay.
 * Sources lists are dropped here because the same county and EPA URLs appear
 * on most of the live service pages and add tens of KB; HTML and .md twins keep
 * the lists.
 */
export function isLlmsFullServiceBoilerplateHeading(heading: string) {
	if (isLlmsFullRepeatedBoilerplateHeading(heading)) return true
	const title = heading.trim()
	if (title === "Sources") return true
	if (title === "Read the transcript") return true
	return false
}

/** Service copy for llms-full.txt: unique body and FAQs, no Serving or Sources. */
export function serviceNarrativeMarkdown(markdown: string) {
	return dropMarkdownH2Sections(
		markdown,
		isLlmsFullServiceBoilerplateHeading,
	).trim()
}

/**
 * One homeowner compare or maintenance page for llms-full.txt. Uses the
 * markdown-twin body and drops Related services plus closing quote CTAs.
 */
export function llmsFullHomeownerGuideSection(twinBody: string) {
	return llmsFullFromMarkdownTwin(
		repeatedBoilerplateNarrativeMarkdown(twinBody),
	)
}

function isLlmsFullBlogFaqHeading(heading: string) {
	const title = heading.trim()
	return title === "Frequently asked questions" || title === "FAQ"
}

/**
 * Expert Tips guide copy for llms-full section files. Unique narrative and
 * FAQs stay. Sources, images, quote CTAs, and the spoken transcript are
 * dropped (they stay on HTML and `.md`).
 */
export function llmsFullBlogGuideSection(
	twinBody: string,
	options?: { dropFaqs?: boolean },
) {
	let narrative = stripMarkdownImages(serviceNarrativeMarkdown(twinBody))
	if (options?.dropFaqs) {
		narrative = dropMarkdownH2Sections(
			narrative,
			isLlmsFullBlogFaqHeading,
		).trim()
	}
	return llmsFullFromMarkdownTwin(narrative)
}

/**
 * Town hub copy for llms-full.txt. Uses the same markdown-twin link rewrite
 * as other copied pages, but omits FAQ, Sources, and nearby-list boilerplate.
 */
export function llmsFullTownGuideSection(
	document: ContentDocument,
	url: string,
) {
	const narrative = townHubNarrativeMarkdown(document.content)
	return llmsFullFromMarkdownTwin(
		`# ${document.title}

Source: ${url}

${agentPageLinks(narrative)}`,
	)
}

/** Demote a markdown twin so it nests under an llms-full.txt section heading. */
export function llmsFullFromMarkdownTwin(body: string) {
	return demoteHeadings(body.trim())
}

/** Point root-relative Markdown links at the live site so they work off-site. */
export function absolutizeMarkdownLinks(markdown: string) {
	return markdown.replace(/\]\(\//g, `](${siteConfig.url}/`)
}

/** Keep only the text of links robots.txt blocks; crawlers cannot follow them. */
function unlinkBlockedPaths(markdown: string) {
	return markdown.replace(
		/(?<!!)\[([^\]]+)\]\((\/[^)\s]*)\)/g,
		(link, text: string, href: string) =>
			crawlerDisallow.some((prefix) => href.startsWith(prefix)) ? text : link,
	)
}

/**
 * Point in-page links at the markdown copies assistants fetch, and leave
 * images plus crawler files on their HTML or asset URLs.
 */
export function agentPageLinks(markdown: string) {
	return unlinkBlockedPaths(markdown).replace(
		/\]\((\/[^)\s]+)\)/g,
		(match, href: string) => {
			const [pathPart, hash] = href.split("#")
			if (!pathPart) return match
			if (
				STATIC_HREF.test(pathPart) ||
				pathPart === LLMS_TXT_PATH ||
				llmsFullFilePaths().includes(pathPart)
			) {
				return `](${siteConfig.url}${href})`
			}
			const suffix = hash ? `#${hash}` : ""
			return `](${siteConfig.url}${markdownPathname(pathPart)}${suffix})`
		},
	)
}

export function llmsFullSection(document: ContentDocument, url: string) {
	return `## ${document.title}

Source: ${url}

${absolutizeMarkdownLinks(unlinkBlockedPaths(demoteHeadings(document.content.trim())))}`
}

/**
 * One service page for llms-full.txt. Same as llmsFullSection, minus the
 * repeated Serving CTA that appears on every service page.
 */
export function llmsFullServiceSection(document: ContentDocument, url: string) {
	const content = serviceNarrativeMarkdown(document.content)
	return `## ${document.title}

Source: ${url}

${absolutizeMarkdownLinks(unlinkBlockedPaths(demoteHeadings(content)))}`
}
