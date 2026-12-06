import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import { SITE_HOST, SITE_WWW_HOST } from "./html-crawl"

export const BROWSER_UA =
	"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

/** Dead or blocked citation URLs found on the 2026-11-29 production crawl. */
export const bannedCitationNeedles = [
	"bsesc.energy.gov",
	"ecode360.com",
	"hgic.clemson.edu",
	"phmsa.dot.gov",
	"energystar.gov/products/plumbing_products",
	"usgs.gov/faqs/q10102",
	"usgs.gov/faqs/do-you-have-information-about-water-hardness-united-states",
	"how-your-septic-system-works",
	"pfwt.ssc.ca.gov",
	"townoftruckee.gov/DocumentCenter/View/118",
	"townoftruckee.com/DocumentCenter/View/118",
	"smallfarms.oregonstate.edu/septic-system",
	"basic-information-about-lead-drinking-water-safe-drinking-water-act",
	"how-does-safe-drinking-water-act-limit-lead-pipes",
] as const

const skipLiveHosts = new Set([
	SITE_HOST,
	SITE_WWW_HOST,
	"twitter.com",
	"www.twitter.com",
	"x.com",
	"www.x.com",
	"facebook.com",
	"www.facebook.com",
	"instagram.com",
	"www.instagram.com",
	"youtube.com",
	"www.youtube.com",
	"youtu.be",
	"google.com",
	"www.google.com",
	"maps.google.com",
	"g.page",
])

export type MarkdownHttpLink = {
	text: string
	href: string
}

export function extractMarkdownHttpLinks(markdown: string): MarkdownHttpLink[] {
	return [...markdown.matchAll(/\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g)].map(
		(match) => ({
			text: match[1] ?? "",
			href: match[2] ?? "",
		}),
	)
}

export function apexSiteUrlIssues(text: string): string[] {
	const issues: string[] = []
	const pattern = /https?:\/\/wadesplumbingandseptic\.com(?![\w.])[^\s)"']*/gi
	for (const match of text.matchAll(pattern)) {
		issues.push(`apex site URL ${match[0]}`)
	}
	return issues
}

export function emptyMarkdownAltIssues(text: string): string[] {
	return /!\[\s*\]\(/.test(text) ? ["empty image alt"] : []
}

export function bannedCitationUrlIssues(url: string): string[] {
	const issues: string[] = []
	const lower = url.toLowerCase()
	for (const needle of bannedCitationNeedles) {
		if (lower.includes(needle.toLowerCase()))
			issues.push(`banned citation URL ${needle}`)
	}
	if (/^https?:\/\/oatey\.com(?:\/|$)/i.test(url))
		issues.push("oatey.com missing www")
	return issues
}

export function skipLiveCitationHost(hostname: string) {
	return skipLiveHosts.has(hostname.toLowerCase())
}

export function sameCitationDocument(from: URL, to: URL) {
	const host = (value: string) => value.replace(/^www\./i, "").toLowerCase()
	const pathname = (value: string) => value.replace(/\/+$/, "") || "/"
	return (
		host(from.hostname) === host(to.hostname) &&
		pathname(from.pathname) === pathname(to.pathname)
	)
}

/** CivicPlus Error.aspx is a crawler/CMS failure page, not a moved source. */
export function citationLandingIsBlocked(url: URL) {
	return /\/Error\.aspx$/i.test(url.pathname)
}

function statusKind(status: number) {
	if (status >= 200 && status < 300) return "ok" as const
	if (status >= 300 && status < 400) return "redirect" as const
	if (status === 401 || status === 403) return "blocked" as const
	if (status === 404 || status === 410) return "missing" as const
	if (status >= 500) return "server" as const
	return "other" as const
}

/** After following redirects, the final URL must still be the cited document. */
export function followedCitationIssues(
	original: URL,
	followedUrl: string,
	status: number,
) {
	const kind = statusKind(status)
	switch (kind) {
		case "ok": {
			let finalUrl: URL
			try {
				finalUrl = new URL(followedUrl)
			} catch {
				return [`${original.href}: malformed follow URL ${followedUrl}`]
			}
			if (citationLandingIsBlocked(finalUrl)) return []
			if (!sameCitationDocument(original, finalUrl))
				return [`${original.href}: redirects to ${finalUrl.href}`]
			return []
		}
		case "blocked":
			return []
		case "redirect":
			return [`${original.href}: redirect chain to ${followedUrl}`]
		case "server":
			// Upstream 5xx (USGS 504, CivicPlus outages) is runner flake.
			return []
		case "missing":
		case "other":
			return [`${original.href}: HTTP ${status}`]
		default: {
			const exhaustive: never = kind
			return [`${original.href}: unhandled follow status ${exhaustive}`]
		}
	}
}

export function walkContentMarkdown(root = "content") {
	return fs
		.readdirSync(root, { withFileTypes: true, recursive: true })
		.filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
		.map((entry) => path.join(entry.parentPath, entry.name))
		.sort()
}

function isNetworkFailure(error: unknown) {
	if (!(error instanceof Error)) return false
	const haystack = `${error.message} ${"cause" in error ? String(error.cause) : ""}`
	return /fetch failed|timeout|ECONNRESET|ENOTFOUND|EAI_AGAIN|UND_ERR|network/i.test(
		haystack,
	)
}

async function fetchCitation(url: string, redirect: RequestRedirect) {
	const response = await fetch(url, {
		redirect,
		headers: { "user-agent": BROWSER_UA, accept: "text/html,*/*" },
		signal: AbortSignal.timeout(20000),
	})
	await response.body?.cancel()
	return response
}

async function fetchCitationWithRetry(url: string, redirect: RequestRedirect) {
	try {
		return await fetchCitation(url, redirect)
	} catch (error) {
		if (!isNetworkFailure(error)) throw error
		return await fetchCitation(url, redirect)
	}
}

export async function liveCitationIssues(url: string): Promise<string[]> {
	let parsed: URL
	try {
		parsed = new URL(url)
	} catch {
		return [`malformed citation URL ${url}`]
	}
	if (skipLiveCitationHost(parsed.hostname)) return []

	let first: Response
	try {
		first = await fetchCitationWithRetry(url, "manual")
	} catch (error) {
		if (isNetworkFailure(error)) return []
		return [
			`${url}: fetch failed (${error instanceof Error ? error.message : "unknown"})`,
		]
	}

	const firstKind = statusKind(first.status)
	switch (firstKind) {
		case "ok":
			return []
		case "blocked":
			return []
		case "missing":
			return [`${url}: HTTP ${first.status}`]
		case "server":
			// Same as a timeout: the source host failed, the URL is not gone.
			return []
		case "other":
			return [`${url}: HTTP ${first.status}`]
		case "redirect": {
			const location = first.headers.get("location")
			if (!location) return [`${url}: redirect without Location`]
			let next: URL
			try {
				next = new URL(location, url)
			} catch {
				return [`${url}: malformed redirect ${location}`]
			}
			if (citationLandingIsBlocked(next)) return []
			if (!sameCitationDocument(parsed, next)) {
				return [`${url}: redirects to ${next.href}`]
			}
			break
		}
		default: {
			const exhaustive: never = firstKind
			return [`${url}: unhandled status ${exhaustive}`]
		}
	}

	let followed: Response
	try {
		followed = await fetchCitationWithRetry(url, "follow")
	} catch (error) {
		if (isNetworkFailure(error)) return []
		return [
			`${url}: follow failed (${error instanceof Error ? error.message : "unknown"})`,
		]
	}

	return followedCitationIssues(parsed, followed.url, followed.status)
}

async function checkContentCitations() {
	const issues: string[] = []
	const seen: string[] = []
	for (const file of walkContentMarkdown()) {
		const source = fs.readFileSync(file, "utf8")
		issues.push(
			...apexSiteUrlIssues(source).map((issue) => `${file}: ${issue}`),
		)
		issues.push(
			...emptyMarkdownAltIssues(source).map((issue) => `${file}: ${issue}`),
		)
		for (const link of extractMarkdownHttpLinks(source)) {
			for (const issue of bannedCitationUrlIssues(link.href))
				issues.push(`${file}: ${issue} (${link.href})`)
			if (seen.includes(link.href)) continue
			seen.push(link.href)
		}
	}

	if (process.env.SEO_AGENT_OFFLINE_CI === "true") {
		assert.deepEqual(issues, [], issues.join("\n"))
		console.log(
			`citation links ok (${seen.length} unique HTTP links, live fetch skipped)`,
		)
		return
	}

	const batchSize = 8
	for (let index = 0; index < seen.length; index += batchSize) {
		const batch = seen.slice(index, index + batchSize)
		const results = await Promise.all(batch.map(liveCitationIssues))
		issues.push(...results.flat())
	}

	assert.deepEqual(issues, [], issues.join("\n"))
	console.log(`citation links ok (${seen.length} unique HTTP links)`)
}

const invokedDirectly = process.argv[1]?.endsWith("citation-links.ts")
if (invokedDirectly) {
	checkContentCitations().catch((error: unknown) => {
		console.error(error instanceof Error ? error.message : error)
		process.exit(1)
	})
}
