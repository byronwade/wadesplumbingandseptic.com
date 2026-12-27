import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { setTimeout as delay } from "node:timers/promises"

import matter from "gray-matter"

import { contactInfo } from "../../lib/contact"
import { htmlIncludesGa4Tag } from "../../lib/ga"
import {
	RECENT_GUIDE_COUNT,
	extractLlmsSitePaths,
	htmlPathnameFromMarkdown,
	llmsFullFilePaths,
	llmsFullSectionFiles,
	markdownPathname,
	selectIndexableGuides,
	selectRecentGuides,
} from "../../lib/llms"
import { HTML_CACHE_CONTROL } from "../../lib/http"
import { freeQuoteHref, weekdayHoursPhrase } from "../../lib/public-facts"
import {
	quoteEmailConfigured,
	quoteUnavailableCopy,
} from "../../lib/quote-request"
import { CONTENT_SECURITY_POLICY } from "../../lib/security-headers"
import {
	META_DESCRIPTION_MAX,
	OG_DESCRIPTION_MAX,
	SPEAKABLE_CSS_SELECTORS,
	TITLE_MAX,
	areaServedDriftIssues,
	offerCatalogDriftIssues,
} from "../../lib/seo"
import {
	COMPARE_HUB_PATH,
	compareGuidePathnames,
	compareHub,
} from "../../lib/compare-guides"
import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicEpisodePath,
	leaksAndLogicEpisodes,
} from "../../lib/leaks-and-logic"
import { listedServicePages } from "../../lib/service-listings"
import { serviceAreaLocations } from "../../lib/service-areas"
import { jsonLdBusinessFactIssues } from "./business-facts"
import { freshPagePathnames, minFreshPageInbound } from "./fresh-pages"
import {
	INTER_FONT_PATH,
	blockingScriptSrcs,
	scriptSrcs,
	canonicalHref,
	classifyHref,
	decodeFragment,
	decodeHtmlText,
	extractBreadcrumbLabels,
	extractIds,
	extractImages,
	extractLinks,
	hasInterFontPreload,
	hasSuspenseLoadingFallback,
	headingCount,
	markdownAlternateHref,
	metaDescription,
	ogDescription,
	pageTitle,
	resolveInternalHref,
	visibleFaqHeadings,
	visibleLead,
	visiblePageText,
	type HtmlImage,
} from "./html-crawl"
import {
	HOMEPAGE_JSON_LD_BUDGET_BYTES,
	breadcrumbJsonLdMatchIssues,
	collectJsonLdNodes,
	advertisedQuoteFormCopy,
	jsonLdParseIssues,
	jsonLdScriptBytes,
	parseJsonLdScripts,
	resolveOfferCatalog,
	type JsonLdNode,
} from "./json-ld-validate"

const origin = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(
	/\/$/,
	"",
)

const requiredBots = [
	"GPTBot",
	"OAI-SearchBot",
	"ChatGPT-User",
	"PerplexityBot",
	"Perplexity-User",
	"ClaudeBot",
	"Claude-SearchBot",
	"Claude-User",
	"Google-Extended",
	"Applebot-Extended",
	"Bingbot",
	"CCBot",
]

const expectedName = "Wade's Plumbing & Septic"
const expectedPhone = "+18312254344"
const expectedTel = `tel:${expectedPhone}`
const expectedEmail = "support@wadesinc.io"
const expectedUrl = "https://www.wadesplumbingandseptic.com"
const expectedStreet = "7737 Highway 9"
const expectedHours = "Mo-Fr 09:00-17:00"

const compareGuidePublishedSentences = new Map<string, readonly string[]>([
	[
		"/compare/tank-vs-tankless-water-heater",
		[
			"The 2025 California Plumbing Code section 507.2 requires straps in the upper third and lower third of the tank.",
			"The 2025 California Plumbing Code section 608.3 requires an expansion tank (or similar device) on a closed water system.",
		],
	],
	[
		"/compare/septic-repair-vs-replacement",
		[
			"Santa Cruz County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not require a permit.",
			"Wade's does not pump tanks.",
		],
	],
	[
		"/compare/heat-pump-vs-gas-tankless-water-heater",
		[
			"The 2025 California Plumbing Code section 507.2 requires straps in the upper third and lower third of the tank.",
			"ENERGY STAR says certified heat pump water heaters use less than half the energy of standard electric models.",
		],
	],
	[
		"/compare/copper-vs-pex-repiping",
		[
			"EPA lists galvanized pipe as a source of lead in drinking water.",
			"A single copper pinhole can be a section repair when the rest of that run is sound.",
		],
	],
	[
		"/compare/trenchless-vs-open-trench-sewer-replacement",
		["Do not jet a line you have reason to think is broken."],
	],
])

/** Lead routes measured at 97 to 100 mobile Lighthouse. Keep maplibre off first load. */
const LEAD_JS_BUDGET_PATHS = new Set([
	"/",
	"/contact",
	"/faq",
	"/facts",
	"/service-offerings/drain-cleaning",
	"/service-offerings/water-heater-installation",
	"/service-offerings/septic-system-installation",
	"/service-offerings/septic-tank-repair-and-replacement",
	"/service-offerings/engineered-septic-system-installation",
	"/service-offerings/pipe-repair-and-replacement",
	"/service-offerings/septic-tank-inspection-and-assessment",
	"/service-area/santa-cruz-ca-plumbing-septic-services",
])
function isHashedAppScript(src: string) {
	const path = (src.split("?")[0] ?? src).replace(/^https?:\/\/[^/]+/, "")
	return (
		(path.startsWith("/assets/") && /\.(m?js)$/.test(path)) ||
		path.startsWith("/_next/static/")
	)
}

/** Uncompressed first-load JS. Measured home was about 586KB; maplibre alone is 926KB. */
const FIRST_LOAD_JS_BUDGET_BYTES = 700_000
const BANNED_FIRST_LOAD_SCRIPT = /maplibre/i
/**
 * Uncompressed HTML. Home dropped after the JSON-LD pass; fail if a
 * refresh dumps more copy into the first document.
 */
const HTML_BYTE_BUDGETS = new Map<string, number>([
	["/", 500_000],
	["/contact", 400_000],
	["/service-offerings/pipe-repair-and-replacement", 420_000],
	["/service-offerings/septic-tank-repair-and-replacement", 420_000],
	["/service-offerings/engineered-septic-system-installation", 420_000],
	["/service-offerings/septic-tank-inspection-and-assessment", 420_000],
	["/service-offerings/septic-system-installation", 420_000],
])

type PageRecord = {
	pathname: string
	status: number
	body: string
	location: string | null
	ids: Set<string>
	canonical: string | undefined
	noindex: boolean
	isHtml: boolean
}

function schemaTypes(value: unknown) {
	if (typeof value === "string") return [value]
	if (Array.isArray(value))
		return value.filter((entry): entry is string => typeof entry === "string")
	return []
}

function nodeHasType(node: JsonLdNode, type: string) {
	return schemaTypes(node["@type"]).includes(type)
}

function jsonLdProviderId(node: JsonLdNode) {
	const provider = node.provider
	if (typeof provider === "string") return provider
	if (provider && typeof provider === "object" && !Array.isArray(provider))
		return (provider as JsonLdNode)["@id"]
	return undefined
}

function jsonLdRefId(value: unknown) {
	if (typeof value === "string") return value
	if (value && typeof value === "object" && !Array.isArray(value))
		return (value as JsonLdNode)["@id"]
	return undefined
}

function indexNowKeyFromPublic() {
	const names = fs
		.readdirSync("public")
		.filter((name) => /^[a-f0-9]{32}\.txt$/.test(name))
	if (names.length !== 1) return null
	const key = names[0]!.slice(0, -4)
	const body = fs.readFileSync(path.join("public", names[0]!), "utf8").trim()
	return body === key ? key : null
}

const FETCH_CONCURRENCY = process.platform === "win32" ? 3 : 8
const FETCH_ATTEMPTS = process.platform === "win32" ? 3 : 2

async function fetchOnce(path: string, redirect: RequestRedirect = "manual") {
	const url = path.startsWith("http")
		? path
		: `${origin}${path.startsWith("/") ? path : `/${path}`}`
	const response = await fetch(url, {
		redirect,
		headers: { "accept-encoding": "identity" },
	})
	return {
		url,
		response,
		body: await response.text(),
		location: response.headers.get("location"),
	}
}

async function fetchHtmlDocument(pathname: string) {
	let fetched = await fetchOnce(pathname)
	for (let attempt = 1; attempt < FETCH_ATTEMPTS; attempt++) {
		if (fetched.response.status !== 200) return fetched
		if (parseJsonLdScripts(fetched.body).length > 0) return fetched
		await delay(250 * attempt)
		fetched = await fetchOnce(pathname)
	}
	return fetched
}

/** Parse loc/lastmod from each <url> block so dates cannot leak across entries. */
export function parseSitemapUrls(xml: string) {
	return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].flatMap((match) => {
		const block = match[1] ?? ""
		const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]
		if (!loc) return []
		return [
			{
				loc,
				lastmod: block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
			},
		]
	})
}

function normalizeFrontmatterDate(value: unknown) {
	if (!value) return undefined
	if (value instanceof Date) return value.toISOString().slice(0, 10)
	return String(value).slice(0, 10)
}

function guidesFromDisk() {
	const dir = path.join(process.cwd(), "content", "posts")
	const posts = fs
		.readdirSync(dir)
		.filter((name) => name.endsWith(".md"))
		.map((name) => {
			const { data } = matter(fs.readFileSync(path.join(dir, name), "utf8"))
			return {
				slug: name.replace(/\.md$/, ""),
				date: normalizeFrontmatterDate(data.date),
				updated: normalizeFrontmatterDate(data.updated),
				noindex: Boolean(data.noindex),
			}
		})
	const recent = selectRecentGuides(posts)
	assert.equal(
		recent.length,
		RECENT_GUIDE_COUNT,
		"content/posts must have enough indexable guides for llms.txt",
	)
	return {
		recent,
		all: selectIndexableGuides(posts),
		bySlug: new Map(posts.map((post) => [post.slug, post])),
	}
}

function assertSitemapParser() {
	const parsed = parseSitemapUrls(`
		<urlset>
			<url><loc>https://example.com/a</loc></url>
			<url><loc>https://example.com/b</loc><lastmod>2026-11-25</lastmod></url>
		</urlset>
	`)
	assert.equal(parsed.length, 2)
	assert.equal(parsed[0]?.loc, "https://example.com/a")
	assert.equal(parsed[0]?.lastmod, undefined)
	assert.equal(parsed[1]?.lastmod, "2026-11-25")
}

function isHtmlPath(pathname: string) {
	return !/\.(?:txt|xml|json|csv|vcf|webmanifest|svg|png|jpe?g|webp|gif|woff2?|css|js|map|ico|md|html)$/i.test(
		pathname,
	)
}

function isServiceOrTown(pathname: string) {
	return (
		pathname.startsWith("/service-offerings/") ||
		pathname.startsWith("/service-area/")
	)
}

function isServicePage(pathname: string) {
	return /^\/service-offerings\/[^/]+$/.test(pathname)
}

function isTownHub(pathname: string) {
	return /^\/service-area\/[a-z0-9-]+-ca-plumbing-septic-services$/.test(
		pathname,
	)
}

function isCityServicePage(pathname: string) {
	return /^\/service-area\/[^/]+\/[^/]+$/.test(pathname)
}

function isAnswerHub(pathname: string) {
	return (
		pathname === "/" ||
		pathname === "/services" ||
		pathname === "/service-areas" ||
		pathname === "/facts" ||
		pathname === "/faq" ||
		pathname === "/contact" ||
		pathname === "/about-us" ||
		pathname.startsWith("/compare/")
	)
}

function htmlHasCssSelector(html: string, selector: string) {
	if (selector === "h1.speakable-headline")
		return /<h1\b[^>]*class="[^"]*\bspeakable-headline\b/.test(html)
	if (selector === ".speakable-summary")
		return /class="[^"]*\bspeakable-summary\b/.test(html)
	return false
}

function speakableSelectors(value: unknown): string[] {
	if (!value || typeof value !== "object" || Array.isArray(value)) return []
	const record = value as JsonLdNode
	if (!schemaTypes(record["@type"]).includes("SpeakableSpecification"))
		return []
	const selectors = record.cssSelector
	if (Array.isArray(selectors))
		return selectors.filter(
			(entry): entry is string => typeof entry === "string",
		)
	if (typeof selectors === "string") return [selectors]
	return []
}

function needsSpeakable(pathname: string, nodes: JsonLdNode[]) {
	return (
		pathname === "/facts" ||
		pathname === "/about-us" ||
		pathname === LEAKS_AND_LOGIC_PATH ||
		pathname === COMPARE_HUB_PATH ||
		pathname.startsWith("/compare/") ||
		isServicePage(pathname) ||
		isTownHub(pathname) ||
		isCityServicePage(pathname) ||
		nodes.some((node) => nodeHasType(node, "BlogPosting"))
	)
}

function needsQuickAnswer(pathname: string, nodes: JsonLdNode[]) {
	return (
		isAnswerHub(pathname) ||
		isServiceOrTown(pathname) ||
		nodes.some((node) => nodeHasType(node, "BlogPosting"))
	)
}

function titleNamesServiceOrTown(pathname: string, title: string) {
	const lower = decodeHtmlText(title).toLowerCase()
	if (isServicePage(pathname)) {
		const slug = pathname.split("/")[2] ?? ""
		const tokens = slug.split("-").filter((part) => part.length >= 4)
		return tokens.some((token) => lower.includes(token))
	}
	if (isTownHub(pathname)) {
		const location = serviceAreaLocations.find((item) => item.href === pathname)
		return location ? lower.includes(location.name.toLowerCase()) : true
	}
	if (isCityServicePage(pathname)) {
		const [, , city, service] = pathname.split("/")
		const location = serviceAreaLocations.find((item) => item.slug === city)
		const tokens = (service ?? "").split("-").filter((part) => part.length >= 4)
		return (
			Boolean(location && lower.includes(location.name.toLowerCase())) &&
			tokens.some((token) => lower.includes(token))
		)
	}
	return true
}

function isSkippablePath(pathname: string) {
	return (
		pathname.startsWith("/_next/") ||
		pathname.startsWith("/assets/") ||
		pathname.startsWith("/api/") ||
		pathname === "/opengraph-image" ||
		pathname === "/twitter-image" ||
		// Intentional 308 to the confirmed Google review URL (entity-facts covers it).
		pathname === "/review"
	)
}

function robotsNoindex(html: string) {
	const content =
		html.match(
			/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i,
		)?.[1] ??
		html.match(
			/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']robots["']/i,
		)?.[1] ??
		""
	return /\bnoindex\b/i.test(content)
}

async function mapPool<T, R>(
	items: T[],
	limit: number,
	worker: (item: T) => Promise<R>,
) {
	const results: R[] = []
	let index = 0
	async function run() {
		while (index < items.length) {
			const current = index++
			results[current] = await worker(items[current]!)
		}
	}
	await Promise.all(
		Array.from({ length: Math.min(limit, items.length) }, () => run()),
	)
	return results
}

function imageNeedsDimensions(image: HtmlImage) {
	if (/\.svg(?:$|\?)/i.test(image.src)) return false
	if (image.src.startsWith("data:")) return false
	if (image.fill) return false
	return !image.width || !image.height
}

async function checkQuoteEndpoint(issues: string[]) {
	const crawlIp = `203.0.113.${1 + Math.floor(Math.random() * 250)}`
	const headers = {
		Origin: origin,
		Accept: "application/json",
		"Content-Type": "application/json",
		"x-real-ip": crawlIp,
		"x-vercel-forwarded-for": crawlIp,
	}

	const forbidden = await fetch(`${origin}/api/quote`, {
		method: "POST",
		headers: {
			Accept: "application/json",
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			name: "Test Homeowner",
			phone: "8312254344",
			message: "Need a drain looked at in Felton.",
		}),
	})
	if (forbidden.status !== 403)
		issues.push(
			`/api/quote: expected 403 without Origin, got ${forbidden.status}`,
		)

	const invalid = await fetch(`${origin}/api/quote`, {
		method: "POST",
		headers,
		body: JSON.stringify({ name: "A" }),
	})
	const invalidBody = (await invalid.json().catch(() => null)) as {
		ok?: boolean
		errors?: Record<string, string>
	} | null
	if (invalid.status !== 400)
		issues.push(
			`/api/quote: invalid payload expected 400, got ${invalid.status}`,
		)
	else if (!invalidBody?.errors)
		issues.push("/api/quote: invalid payload did not return field errors")

	const valid = await fetch(`${origin}/api/quote`, {
		method: "POST",
		headers,
		body: JSON.stringify({
			name: "Test Homeowner",
			phone: "8312254344",
			message: "Need a drain looked at in Felton this week.",
		}),
	})
	const validBody = (await valid.json().catch(() => null)) as {
		ok?: boolean
		error?: string
	} | null
	if (valid.status === 200 && validBody?.ok === true) return
	if (valid.status === 503 && typeof validBody?.error === "string") {
		if (!/call|email/i.test(validBody.error))
			issues.push(
				"/api/quote: failure copy does not tell the visitor how to reach Wade's",
			)
		return
	}
	issues.push(
		`/api/quote: unexpected ${valid.status} ${JSON.stringify(validBody)}`,
	)
}

async function main() {
	const issues: string[] = []

	const robots = await fetchOnce("/robots.txt", "follow")
	assert.equal(robots.response.status, 200, "robots.txt must be 200")
	for (const bot of requiredBots) {
		assert.ok(
			robots.body.includes(`User-Agent: ${bot}`) ||
				robots.body.includes(`User-agent: ${bot}`),
			`robots.txt must name ${bot}`,
		)
	}
	assert.ok(robots.body.includes("Sitemap:"), "robots.txt must list sitemap")
	assert.doesNotMatch(
		robots.body,
		/User-agent: \*\nDisallow: \/$/m,
		"robots.txt must not blanket-block the site",
	)

	const indexNowKey = indexNowKeyFromPublic()
	assert.ok(indexNowKey, "public/ must contain one matching IndexNow key file")
	const indexNow = await fetchOnce(`/${indexNowKey}.txt`, "manual")
	assert.equal(indexNow.response.status, 200, "IndexNow key file must be 200")
	assert.equal(
		indexNow.body.trim(),
		indexNowKey,
		"IndexNow key file body must match its filename",
	)

	const gscFile = "google9923d8f225157eab.html"
	const gscExpected = "google-site-verification: google9923d8f225157eab.html"
	assert.equal(
		fs.readFileSync(path.join("public", gscFile), "utf8").trim(),
		gscExpected,
		"GSC HTML verification file on disk must stay the Google token line",
	)
	const gsc = await fetchOnce(`/${gscFile}`, "manual")
	assert.equal(
		gsc.response.status,
		200,
		"GSC HTML verification file must be HTTP 200",
	)
	assert.equal(
		gsc.location,
		null,
		"GSC HTML verification file must not redirect",
	)
	assert.equal(
		gsc.body.trim(),
		gscExpected,
		"GSC HTML verification file must be served unwrapped",
	)
	assert.doesNotMatch(
		gsc.body,
		/<html/i,
		"GSC HTML verification file must not be HTML-wrapped",
	)

	function workerHtmlHeaderIssues(pathname: string, response: Response) {
		const found: string[] = []
		if (
			response.headers.get("content-security-policy") !==
			CONTENT_SECURITY_POLICY
		)
			found.push(`${pathname}: missing Worker Content-Security-Policy`)
		if (response.headers.get("x-content-type-options") !== "nosniff")
			found.push(`${pathname}: missing X-Content-Type-Options`)
		if (response.headers.get("cache-control") !== HTML_CACHE_CONTROL)
			found.push(
				`${pathname}: expected HTML Cache-Control, got ${response.headers.get("cache-control") || "missing"}`,
			)
		return found
	}

	const homeHeaders = await fetchOnce("/", "manual")
	assert.equal(homeHeaders.response.status, 200, "homepage must be 200")
	issues.push(...workerHtmlHeaderIssues("/", homeHeaders.response))

	const quoteErrorPage = await fetchOnce("/contact?quote=error", "manual")
	assert.equal(
		quoteErrorPage.response.status,
		200,
		"/contact?quote=error must be 200 (query string must reach the Worker)",
	)
	issues.push(
		...workerHtmlHeaderIssues("/contact?quote=error", quoteErrorPage.response),
	)
	if (!quoteErrorPage.body.includes(quoteUnavailableCopy))
		issues.push("/contact?quote=error: missing quote failure copy")

	const popularTips = await fetchOnce("/expert-tips?sort=popular", "manual")
	assert.equal(
		popularTips.response.status,
		200,
		"/expert-tips?sort=popular must be 200",
	)
	if (!/sort-chip-on[^>]*>Most popular/.test(popularTips.body))
		issues.push(
			"/expert-tips?sort=popular: Worker must SSR the popular sort (not prerendered default HTML)",
		)

	assertSitemapParser()

	const sitemap = await fetchOnce("/sitemap.xml", "follow")
	assert.equal(sitemap.response.status, 200, "sitemap.xml must be 200")
	const entries = parseSitemapUrls(sitemap.body)
	assert.ok(entries.length > 50, `sitemap too small: ${entries.length}`)

	const missingLastmod = entries.filter((entry) => !entry.lastmod)
	assert.deepEqual(
		missingLastmod.map((entry) => entry.loc),
		[],
		"sitemap URLs need lastmod",
	)
	const invalidLastmod = entries.filter(
		(entry) => entry.lastmod && Number.isNaN(Date.parse(entry.lastmod)),
	)
	assert.deepEqual(
		invalidLastmod.map((entry) => `${entry.loc} lastmod=${entry.lastmod}`),
		[],
		"sitemap lastmod values must be real dates",
	)
	const clockLastmod = entries.filter(
		(entry) => entry.lastmod && /T\d{2}:\d{2}/.test(entry.lastmod),
	)
	assert.deepEqual(
		clockLastmod.map((entry) => `${entry.loc} lastmod=${entry.lastmod}`),
		[],
		"sitemap lastmod must be a calendar day, not a deploy timestamp",
	)

	const serviceAlias = await fetchOnce("/services/drain-cleaning", "manual")
	if (
		serviceAlias.response.status !== 308 &&
		serviceAlias.response.status !== 301
	) {
		issues.push(
			`/services/drain-cleaning: expected redirect to /service-offerings/drain-cleaning, got ${serviceAlias.response.status}`,
		)
	} else if (
		!(serviceAlias.location ?? "").includes("/service-offerings/drain-cleaning")
	) {
		issues.push(
			`/services/drain-cleaning: redirected to ${serviceAlias.location} instead of /service-offerings/drain-cleaning`,
		)
	}

	const campaignLp = await fetchOnce("/septic-replacement-santa-cruz", "manual")
	if (
		campaignLp.response.status !== 308 &&
		campaignLp.response.status !== 301
	) {
		issues.push(
			`/septic-replacement-santa-cruz: expected redirect to /service-offerings/septic-system-installation, got ${campaignLp.response.status}`,
		)
	} else if (
		!(campaignLp.location ?? "").includes(
			"/service-offerings/septic-system-installation",
		)
	) {
		issues.push(
			`/septic-replacement-santa-cruz: redirected to ${campaignLp.location} instead of /service-offerings/septic-system-installation`,
		)
	}

	for (const [from, expected] of [
		["/lp/emergency-plumber-santa-cruz-county", "/contact"],
		["/expert-tips/emergency-plumber-santa-cruz-county", "/contact"],
		["/lp/about", "/about-us"],
		[
			"/lp/septic-pumping-essentials-santa-cruz",
			"/service-offerings/septic-tank-inspection-and-assessment",
		],
	] as const) {
		const hop = await fetchOnce(from, "manual")
		if (hop.response.status !== 308 && hop.response.status !== 301) {
			issues.push(
				`${from}: expected redirect to ${expected}, got ${hop.response.status}`,
			)
			continue
		}
		if (!(hop.location ?? "").includes(expected)) {
			issues.push(
				`${from}: redirected to ${hop.location} instead of ${expected}`,
			)
			continue
		}
		const nextUrl = hop.location ? new URL(hop.location, hop.url).href : ""
		if (!nextUrl) continue
		try {
			const second = await fetchOnce(nextUrl, "manual")
			if (second.response.status >= 300 && second.response.status < 400) {
				issues.push(
					`${from}: redirect chain ${hop.location} -> ${second.location}`,
				)
			}
		} catch {
			// First hop is already recorded.
		}
	}

	const retiredAlias = await fetchOnce("/services/septic-pumping", "manual")
	if (
		retiredAlias.response.status !== 308 &&
		retiredAlias.response.status !== 301
	) {
		issues.push(
			`/services/septic-pumping: expected redirect to /service-offerings/septic-tank-inspection-and-assessment, got ${retiredAlias.response.status}`,
		)
	} else if (
		!(retiredAlias.location ?? "").includes(
			"/service-offerings/septic-tank-inspection-and-assessment",
		)
	) {
		issues.push(
			`/services/septic-pumping: redirected to ${retiredAlias.location} instead of /service-offerings/septic-tank-inspection-and-assessment`,
		)
	}

	const llms = await fetchOnce("/llms.txt", "follow")
	assert.equal(llms.response.status, 200)
	const llmsFullFiles: Array<{ path: string; body: string }> = []
	for (const pathname of llmsFullFilePaths()) {
		const file = await fetchOnce(pathname, "follow")
		assert.equal(file.response.status, 200, pathname)
		llmsFullFiles.push({ path: pathname, body: file.body })
	}
	const llmsFullHub =
		llmsFullFiles.find((file) => file.path === "/llms-full.txt")?.body ?? ""
	const llmsFullUnion = llmsFullFiles.map((file) => file.body).join("\n")
	const {
		recent: recentGuides,
		all: allGuides,
		bySlug: postsBySlug,
	} = guidesFromDisk()
	assert.ok(llms.body.includes(expectedName), "llms.txt business name")
	assert.ok(llms.body.includes("831.225.4344"), "llms.txt phone")
	assert.ok(llms.body.includes(expectedStreet), "llms.txt address")
	assert.ok(
		llms.body.includes("Monday to Friday, 9:00 AM to 5:00 PM"),
		"llms.txt hours",
	)
	assert.ok(llms.body.includes(expectedUrl), "llms.txt URL")
	assert.ok(llms.body.includes("Recent guides"), "llms.txt recent guides")
	assert.ok(llmsFullHub.includes(expectedName), "llms-full hub business name")
	assert.ok(llmsFullHub.includes("831.225.4344"), "llms-full hub phone")
	assert.ok(llmsFullHub.includes("# Full-text files"), "llms-full hub files")
	for (const file of llmsFullSectionFiles) {
		assert.ok(
			llms.body.includes(file.path),
			`llms.txt should link ${file.path}`,
		)
		assert.ok(
			llmsFullHub.includes(file.path),
			`llms-full hub should link ${file.path}`,
		)
	}
	for (const guide of recentGuides) {
		assert.ok(
			llms.body.includes(`/${guide.slug}`),
			`llms.txt recent guide /${guide.slug}`,
		)
		assert.ok(
			llmsFullUnion.includes(`/${guide.slug}`),
			`llms-full recent guide /${guide.slug}`,
		)
	}
	for (const guide of allGuides) {
		assert.ok(
			llms.body.includes(`/${guide.slug}`),
			`llms.txt guide /${guide.slug}`,
		)
		assert.ok(
			llmsFullUnion.includes(`/${guide.slug}`),
			`llms-full guide /${guide.slug}`,
		)
	}
	assert.ok(
		llms.body.includes("/service-area/santa-cruz-ca-plumbing-septic-services"),
		"llms.txt Santa Cruz town page",
	)
	assert.ok(
		llmsFullUnion.includes(
			"/service-area/santa-cruz-ca-plumbing-septic-services",
		),
		"llms-full Santa Cruz town page",
	)
	assert.ok(
		llmsFullUnion.includes("# About and policies"),
		"llms-full should include About and policies",
	)
	assert.ok(
		llmsFullUnion.includes("# Town guides"),
		"llms-full should include Town guides",
	)
	assert.ok(
		llmsFullUnion.includes("# Compare and maintenance"),
		"llms-full should include Compare and maintenance",
	)
	for (const pathname of [
		"/about-us",
		"/services",
		"/service-category/plumbing",
		"/service-category/septic",
		"/service-category/commercial",
		"/warranties",
		"/financing",
		"/insurance-claims",
		"/septic-solutions",
		"/testimonials",
		"/leaks-and-logic",
		COMPARE_HUB_PATH,
		"/careers",
		"/rebates",
		"/category/plumbing-tips",
		"/compare/hydro-jetting-vs-snaking",
		"/maintenance-guide",
	]) {
		assert.ok(
			llmsFullUnion.includes(`Source: ${expectedUrl}${pathname}`),
			`llms-full about ${pathname}`,
		)
	}
	for (const location of serviceAreaLocations) {
		assert.ok(
			llmsFullUnion.includes(`Source: ${expectedUrl}${location.href}`),
			`llms-full town ${location.href}`,
		)
	}
	assert.ok(
		llmsFullUnion.includes("Bear Creek Estates"),
		"llms-full should include Boulder Creek Bear Creek Estates copy",
	)
	assert.ok(
		llmsFullUnion.includes("Seabright"),
		"llms-full should include Santa Cruz Seabright copy",
	)
	const glossaryTermSources = [
		...llmsFullUnion.matchAll(
			/^Source: https:\/\/www\.wadesplumbingandseptic\.com\/glossary\/(?:plumbing|septic)\/[a-z0-9-]+$/gm,
		),
	]
	assert.equal(
		glossaryTermSources.length,
		96,
		"llms-full should copy all 96 glossary term pages",
	)
	assert.equal(
		[...llmsFullUnion.matchAll(/^### Santa Cruz County$/gm)].length,
		96,
		"llms-full should keep Santa Cruz County copy on every glossary term",
	)
	assert.ok(
		llms.body.includes("## Plumbing glossary"),
		"llms.txt should list plumbing glossary terms",
	)
	assert.ok(
		llms.body.includes("## Septic glossary"),
		"llms.txt should list septic glossary terms",
	)
	assert.ok(
		llms.body.includes("/glossary/plumbing/abs-pipe.md"),
		"llms.txt should list a plumbing glossary term markdown twin",
	)
	assert.ok(
		llms.body.includes("/glossary/septic/advanced-treatment-unit.md"),
		"llms.txt should list a septic glossary term markdown twin",
	)
	assert.ok(
		llms.body.includes("Base URL: https://www.wadesplumbingandseptic.com/"),
		"llms.txt should advertise the v2.1 Base URL",
	)
	assert.ok(
		llms.body.includes("/service-offerings/septic-system-installation.md"),
		"llms.txt should list markdown copies of service pages",
	)
	for (const mdPath of [
		"/index.md",
		"/facts.md",
		"/service-offerings/septic-system-installation.md",
	]) {
		const markdown = await fetchOnce(mdPath, "manual")
		if (markdown.response.status !== 200) {
			issues.push(`${mdPath}: HTTP ${markdown.response.status}`)
			continue
		}
		const contentType = markdown.response.headers.get("content-type") ?? ""
		if (!contentType.includes("text/markdown"))
			issues.push(
				`${mdPath}: expected text/markdown, got ${contentType || "missing Content-Type"}`,
			)
		const robots = markdown.response.headers.get("x-robots-tag") ?? ""
		if (!/noindex/i.test(robots))
			issues.push(`${mdPath}: markdown should send X-Robots-Tag noindex`)
		if (!markdown.body.includes("Source:"))
			issues.push(`${mdPath}: markdown copy missing Source line`)
		if (!markdown.body.includes(expectedName))
			issues.push(`${mdPath}: markdown copy missing business name`)
	}
	if (!quoteEmailConfigured()) {
		const header = llms.body.split("## Services")[0] ?? ""
		assert.ok(
			header.includes(`or email ${contactInfo.email}`),
			"llms.txt booking line should name email when the quote form is hidden",
		)
		assert.equal(
			header.includes("request a free quote at"),
			false,
			"llms.txt booking line should not point at the hidden contact form",
		)
	}

	const htmlEntries = entries.filter((entry) => {
		const pathname = new URL(entry.loc).pathname
		return isHtmlPath(pathname)
	})
	const sitemapPaths = new Set(
		entries.map((entry) => new URL(entry.loc).pathname),
	)
	for (const guide of allGuides) {
		assert.ok(
			sitemapPaths.has(`/${guide.slug}`),
			`guide missing from sitemap: /${guide.slug}`,
		)
	}

	const titles = new Map<string, string>()
	const descriptions = new Map<string, string>()
	const pages = new Map<string, PageRecord>()
	const pending = new Set<string>()
	const assets = new Set<string>()
	const markdownTwins = new Set<string>()
	const blockingScripts = new Set<string>()
	const leadScripts = new Map<string, Set<string>>()
	const assetSizes = new Map<string, number>()
	const fragments = new Map<string, Set<string>>()
	const outbound = new Map<string, Set<string>>()
	let plumberNodes = 0
	assets.add(INTER_FONT_PATH)

	function addHop(from: string, to: string) {
		if (!to.startsWith("/") || isSkippablePath(to) || !isHtmlPath(to)) return
		const edges = outbound.get(from) ?? new Set<string>()
		edges.add(to)
		outbound.set(from, edges)
	}

	function noteFragment(pathname: string, hash: string, from: string) {
		if (!hash) return
		const key = `${pathname}#${hash}`
		const sources = fragments.get(key) ?? new Set()
		sources.add(from)
		fragments.set(key, sources)
	}

	function noteTarget(pathname: string, from: string, hash = "") {
		if (!pathname.startsWith("/") || isSkippablePath(pathname)) return
		if (!isHtmlPath(pathname)) {
			assets.add(pathname)
			return
		}
		noteFragment(pathname, hash, from)
		if (!pages.has(pathname)) pending.add(pathname)
	}

	function inspectHtml(pathname: string, body: string) {
		if (hasSuspenseLoadingFallback(body))
			issues.push(
				`${pathname}: Suspense fallback is Loading… (or Loading services… / Loading guides…)`,
			)
		if (!hasInterFontPreload(body))
			issues.push(`${pathname}: missing Inter font preload`)
		if (!/rel=["']describedby["']/.test(body) || !body.includes("/llms.txt"))
			issues.push(`${pathname}: missing describedby link to /llms.txt`)
		if (
			pathname === "/" &&
			!body.includes('href="/service-offerings/drain-cleaning"')
		) {
			issues.push(
				`${pathname}: symptom list missing crawlable drain-cleaning link`,
			)
		}
		if (pathname === "/" && /<select\b/i.test(body)) {
			issues.push(
				`${pathname}: homepage <select> pulls a client island; symptom rows must stay plain links`,
			)
		}
		if (!htmlIncludesGa4Tag(body)) {
			issues.push(
				`${pathname}: missing GA4 measurement ID G-0XZEMVRJF1 or gtag.js loader`,
			)
		}
		for (const src of blockingScriptSrcs(body)) {
			if (/googletagmanager\.com\/gtag\/js/i.test(src)) {
				issues.push(`${pathname}: GA4 gtag loader is render-blocking (${src})`)
			}
		}
		if (
			(pathname === "/expert-tips" ||
				pathname === "/expert-tips/popular" ||
				pathname === "/expert-tips/trending" ||
				pathname.startsWith("/category/")) &&
			!/aria-label="Every guide"/.test(body)
		) {
			issues.push(`${pathname}: missing crawlable Every guide catalog`)
		}
		for (const src of blockingScriptSrcs(body)) {
			if (!isHashedAppScript(src)) continue
			const assetPath = src.split("?")[0] ?? src
			assets.add(assetPath)
			blockingScripts.add(assetPath)
		}
		for (const src of scriptSrcs(body)) {
			if (
				LEAD_JS_BUDGET_PATHS.has(pathname) &&
				BANNED_FIRST_LOAD_SCRIPT.test(src)
			)
				issues.push(`${pathname}: first-load script includes maplibre (${src})`)
			if (!isHashedAppScript(src)) continue
			const assetPath = src.split("?")[0] ?? src
			assets.add(assetPath)
			if (!LEAD_JS_BUDGET_PATHS.has(pathname)) continue
			const set = leadScripts.get(pathname) ?? new Set<string>()
			set.add(assetPath)
			leadScripts.set(pathname, set)
		}

		const blocks = parseJsonLdScripts(body)
		if (blocks.length === 0)
			issues.push(`${pathname}: no JSON-LD (${body.length} bytes)`)
		issues.push(...jsonLdParseIssues(blocks, pathname))

		for (const block of blocks) {
			issues.push(
				...jsonLdBusinessFactIssues(block).map(
					(issue) => `${pathname}: ${issue}`,
				),
			)
		}

		const nodes = blocks.flatMap((block) => collectJsonLdNodes(block))
		const visible = visiblePageText(body)
		const formBooking = `request a free quote at ${expectedUrl}/contact`
		const hasFaqPage = nodes.some((node) => nodeHasType(node, "FAQPage"))
		const faqHeadings = visibleFaqHeadings(body)
		if (
			(faqHeadings.length > 0 ||
				pathname === "/" ||
				pathname === "/faq" ||
				pathname === "/facts" ||
				pathname === "/about-us" ||
				pathname === "/contact") &&
			!hasFaqPage
		) {
			issues.push(`${pathname}: visible FAQ is missing FAQPage JSON-LD`)
		}
		for (const node of nodes) {
			if (!nodeHasType(node, "FAQPage")) continue
			const questions = Array.isArray(node.mainEntity) ? node.mainEntity : []
			for (const item of questions) {
				if (!item || typeof item !== "object") continue
				const question = (item as JsonLdNode).name
				if (typeof question !== "string" || !question) continue
				if (!visible.includes(question))
					issues.push(`${pathname}: FAQPage question not visible: ${question}`)
				if (!quoteEmailConfigured()) {
					const accepted = (item as JsonLdNode).acceptedAnswer
					const answerText =
						accepted &&
						typeof accepted === "object" &&
						"text" in accepted &&
						typeof (accepted as JsonLdNode).text === "string"
							? ((accepted as JsonLdNode).text as string)
							: ""
					if (answerText.includes(formBooking))
						issues.push(
							`${pathname}: FAQ answer still points at the contact form while quote email is unconfigured: ${question}`,
						)
				}
			}
		}
		issues.push(
			...breadcrumbJsonLdMatchIssues(
				nodes,
				extractBreadcrumbLabels(body),
				pathname,
				origin,
			),
		)
		if (!visible.includes("831.225.4344"))
			issues.push(`${pathname}: footer/page missing phone 831.225.4344`)
		if (!visible.includes(expectedStreet))
			issues.push(`${pathname}: footer/page missing ${expectedStreet}`)
		if (!visible.includes("Monday to Friday, 9:00 AM to 5:00 PM"))
			issues.push(`${pathname}: footer/page missing weekday hours`)
		const posting = nodes.find((node) => nodeHasType(node, "BlogPosting"))
		if (posting) {
			const slug = pathname.replace(/^\//, "")
			const post = postsBySlug.get(slug)
			const expectedModified = post?.updated ?? post?.date
			if (expectedModified && posting.dateModified !== expectedModified) {
				issues.push(
					`${pathname}: dateModified ${String(posting.dateModified)} != ${expectedModified}`,
				)
			}
			if (post?.date && posting.datePublished !== post.date) {
				issues.push(
					`${pathname}: datePublished ${String(posting.datePublished)} != ${post.date}`,
				)
			}
			if (posting["@id"] !== `${expectedUrl}${pathname}#article`) {
				issues.push(`${pathname}: BlogPosting @id ${String(posting["@id"])}`)
			}
			for (const field of ["author", "publisher"] as const) {
				const value = posting[field]
				const id =
					typeof value === "string"
						? value
						: value &&
							  typeof value === "object" &&
							  !Array.isArray(value) &&
							  typeof (value as JsonLdNode)["@id"] === "string"
							? ((value as JsonLdNode)["@id"] as string)
							: ""
				if (id !== `${expectedUrl}/#business`)
					issues.push(
						`${pathname}: BlogPosting ${field} ${id || "(missing)"} is not ${expectedUrl}/#business`,
					)
			}
		}
		if (
			!quoteEmailConfigured() &&
			pathname === "/facts" &&
			/request a quote on the contact page/i.test(visible)
		) {
			issues.push(
				`${pathname}: facts still tell assistants to use the contact page while quote email is unconfigured`,
			)
		}
		if (isServicePage(pathname)) {
			const service = nodes.find(
				(node) =>
					nodeHasType(node, "Service") &&
					typeof node["@id"] === "string" &&
					node["@id"].endsWith("#service"),
			)
			if (!service) {
				issues.push(`${pathname}: Service missing @id #service`)
			} else {
				if (service["@id"] !== `${expectedUrl}${pathname}#service`)
					issues.push(`${pathname}: Service @id ${String(service["@id"])}`)
				if (jsonLdProviderId(service) !== `${expectedUrl}/#business`)
					issues.push(
						`${pathname}: Service provider ${String(jsonLdProviderId(service))} is not the Plumber @id`,
					)
				for (const issue of areaServedDriftIssues(service.areaServed))
					issues.push(`${pathname}: ${issue}`)
			}
		}
		const plumbers = nodes.filter((node) => nodeHasType(node, "Plumber"))
		if (plumbers.length !== 1) {
			issues.push(
				`${pathname}: expected 1 Plumber node, found ${plumbers.length}`,
			)
		} else {
			plumberNodes += 1
			const business = plumbers[0]!
			if (business["@id"] !== `${expectedUrl}/#business`)
				issues.push(`${pathname}: LocalBusiness @id ${String(business["@id"])}`)
			if (business.name !== expectedName)
				issues.push(`${pathname}: LocalBusiness name ${String(business.name)}`)
			if (business.telephone !== expectedPhone)
				issues.push(
					`${pathname}: LocalBusiness telephone ${String(business.telephone)}`,
				)
			const point = business.contactPoint
			if (!point || typeof point !== "object" || Array.isArray(point)) {
				issues.push(`${pathname}: LocalBusiness missing contactPoint`)
			} else {
				const contact = point as JsonLdNode
				if (contact["@type"] !== "ContactPoint")
					issues.push(
						`${pathname}: LocalBusiness contactPoint type ${String(contact["@type"])}`,
					)
				if (contact.telephone !== expectedPhone)
					issues.push(
						`${pathname}: ContactPoint telephone ${String(contact.telephone)}`,
					)
				if (contact.email !== expectedEmail)
					issues.push(
						`${pathname}: ContactPoint email ${String(contact.email)}`,
					)
				if (contact.contactType !== "customer service")
					issues.push(
						`${pathname}: ContactPoint contactType ${String(contact.contactType)}`,
					)
				if ("@id" in contact)
					issues.push(`${pathname}: ContactPoint must not have @id`)
			}
			if (business.url !== expectedUrl)
				issues.push(`${pathname}: LocalBusiness url ${String(business.url)}`)
			if (business.openingHours !== expectedHours)
				issues.push(
					`${pathname}: LocalBusiness hours ${String(business.openingHours)}`,
				)
			if (jsonLdRefId(business.founder) !== `${expectedUrl}/#byron-wade`)
				issues.push(
					`${pathname}: LocalBusiness founder ${String(jsonLdRefId(business.founder))} is not the Person @id`,
				)
			const address = business.address as JsonLdNode | undefined
			if (address?.streetAddress !== expectedStreet)
				issues.push(
					`${pathname}: LocalBusiness street ${String(address?.streetAddress)}`,
				)
			for (const issue of areaServedDriftIssues(business.areaServed))
				issues.push(`${pathname}: ${issue}`)
			if (pathname === "/services") {
				for (const issue of offerCatalogDriftIssues(
					resolveOfferCatalog(business, nodes),
					listedServicePages(),
				))
					issues.push(`${pathname}: ${issue}`)
			} else if (
				nodes.some(
					(node) =>
						nodeHasType(node, "OfferCatalog") &&
						Array.isArray(node.itemListElement),
				)
			) {
				issues.push(`${pathname}: OfferCatalog listings belong on /services`)
			}
		}
		if (
			pathname === "/" ||
			pathname === "/contact" ||
			pathname === "/about-us" ||
			pathname === "/faq" ||
			pathname === "/facts" ||
			pathname === COMPARE_HUB_PATH ||
			pathname.startsWith("/compare/") ||
			isServicePage(pathname) ||
			isTownHub(pathname) ||
			isCityServicePage(pathname) ||
			nodes.some((node) => nodeHasType(node, "BlogPosting"))
		) {
			if (!nodes.some((node) => nodeHasType(node, "BreadcrumbList")))
				issues.push(`${pathname}: missing BreadcrumbList`)
		}
		if (
			pathname === COMPARE_HUB_PATH ||
			pathname.startsWith("/service-category/") ||
			pathname === LEAKS_AND_LOGIC_PATH
		) {
			const collection = nodes.find((node) =>
				nodeHasType(node, "CollectionPage"),
			)
			if (!collection) {
				issues.push(`${pathname}: missing CollectionPage`)
			} else {
				const main = collection.mainEntity
				const mainNode =
					main && typeof main === "object" && !Array.isArray(main)
						? (main as JsonLdNode)
						: undefined
				const mainTypes = mainNode
					? Array.isArray(mainNode["@type"])
						? mainNode["@type"]
						: [mainNode["@type"]]
					: []
				if (!mainTypes.includes("ItemList")) {
					issues.push(`${pathname}: CollectionPage mainEntity must be ItemList`)
				} else {
					const items = Array.isArray(mainNode?.itemListElement)
						? mainNode.itemListElement
						: []
					if (items.length === 0)
						issues.push(`${pathname}: CollectionPage ItemList is empty`)
					const urls = items
						.map((item) =>
							item && typeof item === "object" && "url" in item
								? String((item as JsonLdNode).url ?? "")
								: "",
						)
						.filter(Boolean)
					if (pathname === COMPARE_HUB_PATH) {
						if (urls.length !== compareGuidePathnames.length)
							issues.push(
								`${pathname}: CollectionPage ItemList has ${urls.length} guides, expected ${compareGuidePathnames.length}`,
							)
						for (const guidePath of compareGuidePathnames) {
							if (!urls.includes(`${expectedUrl}${guidePath}`))
								issues.push(`${pathname}: CollectionPage missing ${guidePath}`)
						}
					}
					if (pathname.startsWith("/service-category/")) {
						for (const url of urls) {
							if (!url.includes("/service-offerings/"))
								issues.push(
									`${pathname}: CollectionPage item is not a service URL: ${url}`,
								)
						}
					}
					if (pathname === LEAKS_AND_LOGIC_PATH) {
						if (urls.length !== leaksAndLogicEpisodes.length)
							issues.push(
								`${pathname}: CollectionPage ItemList has ${urls.length} guides, expected ${leaksAndLogicEpisodes.length}`,
							)
						for (const episode of leaksAndLogicEpisodes) {
							const articleUrl = `${expectedUrl}${leaksAndLogicEpisodePath(episode.slug)}`
							if (!urls.includes(articleUrl))
								issues.push(
									`${pathname}: CollectionPage missing ${leaksAndLogicEpisodePath(episode.slug)}`,
								)
							const listed = items.find((entry) => {
								if (!entry || typeof entry !== "object") return false
								return String((entry as JsonLdNode).url ?? "") === articleUrl
							}) as JsonLdNode | undefined
							const listedItem =
								listed?.item &&
								typeof listed.item === "object" &&
								!Array.isArray(listed.item)
									? (listed.item as JsonLdNode)
									: undefined
							if (jsonLdRefId(listedItem) !== `${articleUrl}#article`)
								issues.push(
									`${pathname}: CollectionPage item for ${episode.slug} missing Article @id`,
								)
							if (
								jsonLdRefId(
									listedItem && "video" in listedItem
										? listedItem.video
										: undefined,
								) !== `${articleUrl}#video`
							)
								issues.push(
									`${pathname}: CollectionPage item for ${episode.slug} missing VideoObject @id`,
								)
						}
					}
				}
			}
		}
		if (pathname === "/contact") {
			if (!nodes.some((node) => nodeHasType(node, "ContactPage")))
				issues.push(`${pathname}: missing ContactPage`)
			const contactPage = nodes.find((node) => nodeHasType(node, "ContactPage"))
			if (
				contactPage &&
				jsonLdRefId(contactPage.mainEntity) !== `${expectedUrl}/#business`
			)
				issues.push(`${pathname}: ContactPage mainEntity is not LocalBusiness`)
			if (contactPage && "contactPoint" in contactPage)
				issues.push(`${pathname}: ContactPage must not have contactPoint`)
		}
		if (pathname === "/about-us") {
			if (!nodes.some((node) => nodeHasType(node, "AboutPage")))
				issues.push(`${pathname}: missing AboutPage`)
			if (
				!nodes.some(
					(node) =>
						nodeHasType(node, "Person") &&
						node["@id"] === `${expectedUrl}/#byron-wade`,
				)
			)
				issues.push(`${pathname}: missing founder Person node`)
		}
		if (pathname === "/facts") {
			const factsPage = nodes.find(
				(node) =>
					nodeHasType(node, "WebPage") &&
					typeof node["@id"] === "string" &&
					node["@id"].endsWith("#webpage"),
			)
			if (jsonLdRefId(factsPage?.mainEntity) !== `${expectedUrl}/facts#facts`)
				issues.push(`${pathname}: WebPage mainEntity is not the facts term set`)
		}
		if (
			pathname === "/facts" ||
			pathname === "/leaks-and-logic" ||
			nodes.some((node) => nodeHasType(node, "VideoObject"))
		) {
			if (
				!nodes.some(
					(node) =>
						nodeHasType(node, "Person") &&
						node["@id"] === `${expectedUrl}/#byron-wade`,
				)
			)
				issues.push(`${pathname}: missing founder Person node`)
		}
		if (pathname === "/") {
			const jsonLdBytes = jsonLdScriptBytes(body)
			if (jsonLdBytes > HOMEPAGE_JSON_LD_BUDGET_BYTES) {
				issues.push(
					`${pathname}: JSON-LD is ${jsonLdBytes} bytes (budget ${HOMEPAGE_JSON_LD_BUDGET_BYTES})`,
				)
			}
			if (
				!nodes.some(
					(node) =>
						typeof node["@id"] === "string" &&
						node["@id"] === `${expectedUrl}/#business`,
				)
			) {
				issues.push(`${pathname}: missing canonical business @id`)
			}
		}
		if (isTownHub(pathname) || isCityServicePage(pathname)) {
			const service = nodes.find(
				(node) =>
					nodeHasType(node, "Service") &&
					typeof node["@id"] === "string" &&
					node["@id"].endsWith("#service"),
			)
			if (!service) issues.push(`${pathname}: Service missing @id #service`)
			else if (service["@id"] !== `${expectedUrl}${pathname}#service`)
				issues.push(`${pathname}: Service @id ${String(service["@id"])}`)
			else if (jsonLdProviderId(service) !== `${expectedUrl}/#business`)
				issues.push(
					`${pathname}: Service provider ${String(jsonLdProviderId(service))} is not the Plumber @id`,
				)
			const webPage = nodes.find(
				(node) =>
					nodeHasType(node, "WebPage") &&
					typeof node["@id"] === "string" &&
					node["@id"].endsWith("#webpage"),
			)
			if (!webPage) issues.push(`${pathname}: missing WebPage`)
			else {
				if (webPage["@id"] !== `${expectedUrl}${pathname}#webpage`)
					issues.push(`${pathname}: WebPage @id ${String(webPage["@id"])}`)
				if (
					jsonLdRefId(webPage.mainEntity) !==
					`${expectedUrl}${pathname}#service`
				)
					issues.push(`${pathname}: WebPage mainEntity is not #service`)
				if (jsonLdRefId(webPage.publisher) !== `${expectedUrl}/#business`)
					issues.push(`${pathname}: WebPage publisher is not LocalBusiness`)
				if (jsonLdRefId(webPage.isPartOf) !== `${expectedUrl}/#website`)
					issues.push(`${pathname}: WebPage isPartOf is not WebSite`)
				if (isTownHub(pathname)) {
					const location = serviceAreaLocations.find(
						(item) => item.href === pathname,
					)
					if (
						location &&
						jsonLdRefId(webPage.about) !== `${expectedUrl}${location.href}#area`
					)
						issues.push(`${pathname}: WebPage about is not the town Place`)
				} else {
					const citySlug = pathname.split("/")[2]
					const location = serviceAreaLocations.find(
						(item) => item.slug === citySlug,
					)
					if (
						location &&
						jsonLdRefId(webPage.about) !== `${expectedUrl}${location.href}#area`
					)
						issues.push(`${pathname}: WebPage about is not the town Place`)
				}
			}
		}
		if (needsSpeakable(pathname, nodes)) {
			const host = nodes.find(
				(node) => speakableSelectors(node.speakable).length,
			)
			if (!host) {
				issues.push(`${pathname}: missing SpeakableSpecification`)
			} else {
				const selectors = speakableSelectors(host.speakable)
				for (const expected of SPEAKABLE_CSS_SELECTORS) {
					if (!selectors.includes(expected))
						issues.push(
							`${pathname}: speakable missing cssSelector ${expected}`,
						)
				}
				for (const selector of selectors) {
					if (!htmlHasCssSelector(body, selector))
						issues.push(
							`${pathname}: speakable cssSelector ${selector} not in DOM`,
						)
				}
			}
		}

		const title = pageTitle(body)
		const description = metaDescription(body)
		const socialDescription = ogDescription(body)
		const canonical = canonicalHref(body)
		if (
			pathname.startsWith("/service-category/") &&
			title &&
			!/Santa Cruz County/i.test(decodeHtmlText(title))
		) {
			issues.push(`${pathname}: title missing Santa Cruz County`)
		}
		if (pathname === "/service-category/septic" && title) {
			const decoded = decodeHtmlText(title)
			if (!/install/i.test(decoded))
				issues.push(`${pathname}: title should name septic installation`)
			if (/pump/i.test(decoded))
				issues.push(`${pathname}: title must not mention pumping`)
		}
		if (pathname === COMPARE_HUB_PATH) {
			const crumbs = extractBreadcrumbLabels(body)
			if (crumbs.length !== 2)
				issues.push(
					`${pathname}: expected Home and ${compareHub.breadcrumbLabel} breadcrumbs`,
				)
			else if (crumbs[1]?.name !== compareHub.breadcrumbLabel)
				issues.push(
					`${pathname}: last breadcrumb should be ${compareHub.breadcrumbLabel}`,
				)
		}
		if (pathname.startsWith("/compare/")) {
			const crumbs = extractBreadcrumbLabels(body)
			if (crumbs.length !== 3)
				issues.push(
					`${pathname}: expected Home, ${compareHub.breadcrumbLabel}, Guide breadcrumbs`,
				)
			else if (crumbs[1]?.name !== compareHub.breadcrumbLabel)
				issues.push(
					`${pathname}: middle breadcrumb should be ${compareHub.breadcrumbLabel}`,
				)
		}
		const expectedCanonical = `${expectedUrl}${pathname === "/" ? "" : pathname}`
		const noindex = robotsNoindex(body)
		if (!noindex) {
			const expectedMd = markdownPathname(pathname)
			markdownTwins.add(expectedMd)
			assets.add(expectedMd)
			const alternate = markdownAlternateHref(body)
			if (!alternate)
				issues.push(`${pathname}: missing text/markdown alternate`)
			else {
				const resolved = resolveInternalHref(alternate, pathname, origin)
				const alternatePath =
					resolved && !("external" in resolved) && !("invalid" in resolved)
						? resolved.pathname
						: alternate
				if (alternatePath !== expectedMd)
					issues.push(
						`${pathname}: markdown alternate ${alternate} != ${expectedMd}`,
					)
			}
		}
		if (!title) issues.push(`${pathname}: missing title`)
		if (!description) issues.push(`${pathname}: missing meta description`)
		const decodedTitle = decodeHtmlText(title)
		const decodedDescription = decodeHtmlText(description)
		if (decodedTitle.length > TITLE_MAX)
			issues.push(
				`${pathname}: title is ${decodedTitle.length} characters (max ${TITLE_MAX})`,
			)
		if (decodedDescription && decodedDescription.length > META_DESCRIPTION_MAX)
			issues.push(
				`${pathname}: meta description is ${decodedDescription.length} characters`,
			)
		if (decodedDescription.endsWith("…") || decodedDescription.endsWith("..."))
			issues.push(`${pathname}: meta description ends with an ellipsis`)
		const decodedOg = decodeHtmlText(socialDescription)
		if (decodedOg && decodedOg.length > OG_DESCRIPTION_MAX)
			issues.push(
				`${pathname}: og:description is ${decodedOg.length} characters`,
			)
		if (decodedOg.endsWith("…") || decodedOg.endsWith("..."))
			issues.push(`${pathname}: og:description ends with an ellipsis`)
		if (!noindex) {
			if (titles.has(decodedTitle))
				issues.push(
					`${pathname}: duplicate title "${decodedTitle}" also on ${titles.get(decodedTitle)}`,
				)
			titles.set(decodedTitle, pathname)
			if (decodedDescription) {
				const previous = descriptions.get(decodedDescription)
				if (previous)
					issues.push(
						`${pathname}: duplicate meta description also on ${previous}`,
					)
				descriptions.set(decodedDescription, pathname)
			}
		}
		if (
			title &&
			(isServicePage(pathname) ||
				isTownHub(pathname) ||
				isCityServicePage(pathname)) &&
			!titleNamesServiceOrTown(pathname, title)
		)
			issues.push(`${pathname}: title does not name the town or service`)
		if (!canonical) issues.push(`${pathname}: missing canonical`)
		else if (canonical !== expectedCanonical && canonical !== pathname)
			issues.push(`${pathname}: canonical ${canonical}`)

		const h1 = headingCount(body)
		if (h1 !== 1) issues.push(`${pathname}: expected 1 H1, found ${h1}`)

		const requiredSentences = compareGuidePublishedSentences.get(pathname)
		if (requiredSentences) {
			const text = visiblePageText(body)
			for (const sentence of requiredSentences) {
				if (!text.includes(sentence))
					issues.push(`${pathname}: missing published sentence: ${sentence}`)
			}
		}

		if (isServiceOrTown(pathname)) {
			const lead = visibleLead(body)
			if (!/Quotes are free/i.test(lead))
				issues.push(`${pathname}: missing free-quote summary near the top`)
			if (!/831\.225\.4344/.test(lead))
				issues.push(`${pathname}: missing phone in the top summary`)
			if (
				!/Santa Cruz County|selected addresses/i.test(lead) &&
				!pathname.startsWith("/service-area/")
			)
				issues.push(`${pathname}: missing service area in the top summary`)
		}

		if (needsQuickAnswer(pathname, nodes)) {
			const lead = visibleLead(body)
			if (!/Quick answer/.test(lead))
				issues.push(`${pathname}: missing Quick answer near the top`)
			if (!/1087260/.test(lead))
				issues.push(`${pathname}: missing CSLB license in the top summary`)
		}

		const pageLinks = extractLinks(body)
		const hrefs = pageLinks.map((link) => link.href)
		if (!hrefs.some((href) => href === expectedTel))
			issues.push(`${pathname}: missing Call CTA ${expectedTel}`)
		if (
			!hrefs.some(
				(href) => href === freeQuoteHref || href.endsWith(freeQuoteHref),
			)
		)
			issues.push(`${pathname}: missing Get a Free Quote CTA ${freeQuoteHref}`)

		for (const link of pageLinks) {
			const classified = classifyHref(link.href)
			const looksLikeCall =
				classified.kind === "tel" ||
				(classified.kind === "empty" &&
					/call|831\.225\.4344|\+1\s*831/i.test(link.text))
			if (classified.kind === "empty" || classified.kind === "tel") {
				if (looksLikeCall && link.href !== expectedTel) {
					issues.push(`${pathname}: call link ${link.href || "(empty href)"}`)
				} else if (classified.kind === "empty") {
					issues.push(`${pathname}: empty href`)
				}
				continue
			}
			const resolved = resolveInternalHref(link.href, pathname, origin)
			if (!resolved || "invalid" in resolved) {
				if (resolved && "invalid" in resolved)
					issues.push(`${pathname}: malformed link ${link.href}`)
				continue
			}
			if ("external" in resolved) continue
			if ("apex" in resolved && resolved.apex)
				issues.push(`${pathname}: internal link uses apex host ${link.href}`)
			addHop(pathname, resolved.pathname)
			noteTarget(resolved.pathname, pathname, resolved.hash)
		}

		for (const image of extractImages(body)) {
			if (image.alt === null)
				issues.push(`${pathname}: image ${image.src} is missing alt text`)
			if (imageNeedsDimensions(image))
				issues.push(
					`${pathname}: image ${image.src} is missing width/height (CLS)`,
				)
			const resolved = resolveInternalHref(image.src, pathname, origin)
			if (resolved && !("external" in resolved) && !("invalid" in resolved))
				assets.add(resolved.pathname)
		}
	}

	async function loadPage(pathname: string, fromSitemap: boolean) {
		const localPath = pathname === "/" ? "/" : pathname
		let fetched: Awaited<ReturnType<typeof fetchOnce>>
		try {
			fetched = isHtmlPath(pathname)
				? await fetchHtmlDocument(localPath)
				: await fetchOnce(localPath, "manual")
		} catch (error) {
			issues.push(
				`${pathname}: fetch failed (${error instanceof Error ? error.message : "unknown"})`,
			)
			return
		}
		const { response, body, location } = fetched
		const record: PageRecord = {
			pathname,
			status: response.status,
			body,
			location,
			ids: new Set(),
			canonical: undefined,
			noindex: false,
			isHtml: isHtmlPath(pathname),
		}

		if (response.status >= 300 && response.status < 400) {
			issues.push(
				`${pathname}: redirected to ${location}${fromSitemap ? " (sitemap)" : ""}`,
			)
			if (location) {
				const nextUrl = new URL(location, fetched.url).href
				try {
					const second = await fetchOnce(nextUrl, "manual")
					if (second.response.status >= 300 && second.response.status < 400) {
						issues.push(
							`${pathname}: redirect chain ${location} -> ${second.location}`,
						)
					}
				} catch {
					// The first hop is already recorded; a failed follow-up is not a chain.
				}
			}
			pages.set(pathname, record)
			return
		}
		if (response.status !== 200) {
			issues.push(`${pathname}: HTTP ${response.status}`)
			pages.set(pathname, record)
			return
		}

		if (!record.isHtml) {
			pages.set(pathname, record)
			return
		}

		const htmlBudget = HTML_BYTE_BUDGETS.get(pathname)
		if (htmlBudget && body.length > htmlBudget) {
			issues.push(
				`${pathname}: HTML is ${body.length} bytes (budget ${htmlBudget})`,
			)
		}

		record.ids = extractIds(body)
		record.canonical = canonicalHref(body)
		record.noindex = robotsNoindex(body)
		pages.set(pathname, record)
		inspectHtml(pathname, body)
	}

	for (const listed of [
		...extractLlmsSitePaths(llms.body),
		...extractLlmsSitePaths(llmsFullUnion),
	]) {
		if (
			listed.endsWith(".md") ||
			listed.endsWith(".txt") ||
			listed.endsWith(".xml")
		) {
			assets.add(listed)
			continue
		}
		noteTarget(htmlPathnameFromMarkdown(listed), "/llms.txt")
	}

	await mapPool(htmlEntries, FETCH_CONCURRENCY, async (entry) => {
		const pathname = new URL(entry.loc).pathname
		await loadPage(pathname === "/" ? "/" : pathname, true)
	})

	for (let round = 0; round < 4 && pending.size > 0; round++) {
		const batch = [...pending].filter((pathname) => !pages.has(pathname))
		pending.clear()
		await mapPool(batch, FETCH_CONCURRENCY, async (pathname) => {
			await loadPage(pathname, false)
		})
	}

	for (const pathname of pending) {
		if (!pages.has(pathname))
			issues.push(`${pathname}: linked internally but never fetched`)
	}

	for (const pathname of sitemapPaths) {
		if (!isHtmlPath(pathname)) continue
		const page = pages.get(pathname === "/" ? "/" : pathname)
		if (!page || page.status !== 200 || page.noindex) continue
		const twin = markdownPathname(pathname)
		if (!assets.has(twin) && !markdownTwins.has(twin))
			issues.push(`${pathname}: markdown twin ${twin} was not queued`)
	}

	for (const [target, sources] of fragments) {
		const hashIndex = target.indexOf("#")
		const pathname = target.slice(0, hashIndex)
		const hash = decodeFragment(target.slice(hashIndex + 1))
		const page = pages.get(pathname)
		if (!page || page.status !== 200) continue
		if (page.ids.has(hash)) continue
		issues.push(
			`${pathname}#${hash}: missing heading/id (from ${[...sources].slice(0, 3).join(", ")})`,
		)
	}

	await mapPool([...assets], FETCH_CONCURRENCY, async (pathname) => {
		if (pages.has(pathname) && pages.get(pathname)?.status === 200) return
		const { response, body } = await fetchOnce(pathname, "manual")
		if (response.status >= 300 && response.status < 400) {
			issues.push(`${pathname}: asset redirected`)
			return
		}
		if (response.status !== 200)
			issues.push(`${pathname}: asset HTTP ${response.status}`)
		if (pathname.endsWith(".md") && response.status === 200) {
			const contentType = response.headers.get("content-type") ?? ""
			if (!contentType.includes("text/markdown"))
				issues.push(
					`${pathname}: expected text/markdown, got ${contentType || "missing Content-Type"}`,
				)
			const robots = response.headers.get("x-robots-tag") ?? ""
			if (!/noindex/i.test(robots))
				issues.push(`${pathname}: markdown should send X-Robots-Tag noindex`)
			if (!body.includes("Source:"))
				issues.push(`${pathname}: markdown copy missing Source line`)
		}
		if (blockingScripts.has(pathname) && body.length > 20_000) {
			issues.push(
				`${pathname}: render-blocking script is ${body.length} bytes (budget 20KB). Modern browsers should not download polyfill-nomodule.`,
			)
		}
		assetSizes.set(pathname, body.length)
	})

	for (const [pathname, srcs] of leadScripts) {
		let total = 0
		for (const src of srcs) total += assetSizes.get(src) ?? 0
		if (total > FIRST_LOAD_JS_BUDGET_BYTES) {
			issues.push(
				`${pathname}: first-load JS is ${total} bytes (budget ${FIRST_LOAD_JS_BUDGET_BYTES}). Keep maplibre and other route-only chunks off these lead pages.`,
			)
		}
	}

	for (const [pathname, page] of pages) {
		if (!page.isHtml || page.status !== 200 || page.noindex) continue
		if (isSkippablePath(pathname)) continue
		if (sitemapPaths.has(pathname)) continue
		if (pathname.startsWith("/services/") && pathname.split("/").length === 3)
			continue
		issues.push(`${pathname}: indexable page missing from the sitemap`)
	}

	const contact = pages.get("/contact")
	if (!contact || contact.status !== 200)
		issues.push("/contact: missing from crawl")
	else {
		if (!contact.ids.has("quote"))
			issues.push("/contact: missing #quote target for Free Quote links")
		if (quoteEmailConfigured()) {
			if (!contact.body.includes('action="/api/quote"'))
				issues.push("/contact: quote form action missing")
		} else {
			if (contact.body.includes('action="/api/quote"')) {
				issues.push(
					"/contact: quote form should be hidden when quote email is not configured",
				)
			}
			if (!contact.body.includes(contactInfo.phoneHref))
				issues.push("/contact: call-or-email block missing phone link")
			if (!contact.body.includes(contactInfo.emailHref))
				issues.push("/contact: call-or-email block missing email link")
			if (!contact.body.includes(weekdayHoursPhrase()))
				issues.push("/contact: call-or-email block missing office hours")
			if (advertisedQuoteFormCopy.test(visiblePageText(contact.body)))
				issues.push(
					"/contact: visible copy still advertises a quote form while email is unconfigured",
				)
		}
	}

	const hopsFromHome = new Map<string, number>([["/", 0]])
	const hopQueue = ["/"]
	while (hopQueue.length) {
		const node = hopQueue.shift()!
		const depth = hopsFromHome.get(node) ?? 0
		if (depth >= 2) continue
		for (const next of outbound.get(node) ?? []) {
			if (hopsFromHome.has(next)) continue
			hopsFromHome.set(next, depth + 1)
			hopQueue.push(next)
		}
	}
	const guidePaths = new Set(allGuides.map((guide) => `/${guide.slug}`))
	const expertTipsLinks = outbound.get("/expert-tips") ?? new Set()
	for (const guidePath of guidePaths) {
		if (!expertTipsLinks.has(guidePath))
			issues.push(`/expert-tips: missing crawlable <a href> to ${guidePath}`)
	}

	const inbound = new Map<string, Set<string>>()
	for (const [from, tos] of outbound) {
		for (const to of tos) {
			if (to === from) continue
			const sources = inbound.get(to) ?? new Set()
			sources.add(from)
			inbound.set(to, sources)
		}
	}
	for (const pathname of sitemapPaths) {
		if (!isHtmlPath(pathname) || pathname === "/") continue
		const page = pages.get(pathname)
		if (!page || page.status !== 200 || page.noindex) continue
		const sources = inbound.get(pathname)
		if (!sources || sources.size === 0) {
			issues.push(`${pathname}: no crawlable inbound <a href> from other pages`)
		} else if (
			(freshPagePathnames as readonly string[]).includes(pathname) &&
			sources.size < minFreshPageInbound
		) {
			issues.push(
				`${pathname}: ${sources.size} inbound pages (need ${minFreshPageInbound})`,
			)
		}
	}

	for (const pathname of sitemapPaths) {
		if (
			!isServicePage(pathname) &&
			!isTownHub(pathname) &&
			!isCityServicePage(pathname) &&
			!guidePaths.has(pathname)
		)
			continue
		const hops = hopsFromHome.get(pathname)
		if (hops === undefined || hops > 2)
			issues.push(
				`${pathname}: not reachable within 2 clicks of home${hops === undefined ? "" : ` (${hops} hops)`}`,
			)
	}

	await checkQuoteEndpoint(issues)

	assert.ok(
		plumberNodes > 0,
		"crawled HTML must include the sitewide Plumber JSON-LD",
	)

	if (issues.length) {
		const cls = issues.filter((issue) => issue.includes("width/height (CLS)"))
		const rest = issues.filter((issue) => !issue.includes("width/height (CLS)"))
		console.error(`Built-output crawl issues (${issues.length}):`)
		for (const issue of rest) console.error(`  ${issue}`)
		if (cls.length)
			console.error(
				`  ${cls.length} images missing width/height (first: ${cls[0]})`,
			)
		process.exitCode = 1
		return
	}

	console.log(
		`Built-output crawl passed (${entries.length} sitemap URLs, ${htmlEntries.length} HTML pages, ${pages.size} fetched paths, ${plumberNodes} Plumber nodes)`,
	)
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
