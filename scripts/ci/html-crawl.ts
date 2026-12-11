export type HtmlLink = {
	href: string
	text: string
}

export type HtmlImage = {
	src: string
	alt: string | null
	width: string | null
	height: string | null
	fill: boolean
}

function attr(openTag: string, name: string) {
	const match = openTag.match(
		new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"),
	)
	return match?.[1] ?? match?.[2] ?? null
}

export function stripNonMarkup(html: string) {
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, " ")
		.replace(/<style[\s\S]*?<\/style>/gi, " ")
		.replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
}

export function pageTitle(html: string) {
	return html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? ""
}

export function metaDescription(html: string) {
	return (
		html.match(
			/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i,
		)?.[1] ??
		html.match(
			/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i,
		)?.[1] ??
		""
	)
}

export function ogDescription(html: string) {
	return (
		html.match(
			/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i,
		)?.[1] ??
		html.match(
			/<meta[^>]+content=["']([^"']*)["'][^>]+property=["']og:description["']/i,
		)?.[1] ??
		""
	)
}

export function canonicalHref(html: string) {
	return (
		html.match(
			/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i,
		)?.[1] ??
		html.match(
			/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i,
		)?.[1]
	)
}

export function extractIds(html: string) {
	const ids = new Set<string>()
	const markup = stripNonMarkup(html)
	for (const match of markup.matchAll(
		/\b(?:id|name)\s*=\s*(?:"([^"]+)"|'([^']+)')/gi,
	)) {
		const value = match[1] ?? match[2]
		if (value) ids.add(value)
	}
	return ids
}

export function extractLinks(html: string): HtmlLink[] {
	const links: HtmlLink[] = []
	const markup = stripNonMarkup(html)
	for (const match of markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
		const href = attr(match[1] ?? "", "href")
		if (href === null) continue
		const text = (match[2] ?? "")
			.replace(/<[^>]+>/g, " ")
			.replace(/\s+/g, " ")
			.trim()
		links.push({ href, text })
	}
	return links
}

export function extractImages(html: string): HtmlImage[] {
	const images: HtmlImage[] = []
	const markup = stripNonMarkup(html)
	for (const match of markup.matchAll(/<img\b([^>]*)>/gi)) {
		const open = match[1] ?? ""
		const src = attr(open, "src")
		if (!src) continue
		const nimg = attr(open, "data-nimg")
		const style = attr(open, "style") ?? ""
		images.push({
			src,
			alt: attr(open, "alt"),
			width: attr(open, "width"),
			height: attr(open, "height"),
			fill:
				nimg === "fill" ||
				/position:\s*absolute/i.test(style) ||
				/\binset-0\b/.test(open),
		})
	}
	return images
}

export function headingCount(html: string) {
	return [...stripNonMarkup(html).matchAll(/<h1\b/gi)].length
}

export function decodeHtmlText(text: string) {
	return text
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&apos;|&#39;|&#x27;/gi, "'")
		.replace(/&quot;/g, '"')
}

export function visiblePageText(html: string) {
	return decodeHtmlText(stripNonMarkup(html).replace(/<[^>]+>/g, " "))
		.replace(/\s+/g, " ")
		.trim()
}

/** React PPR/streaming pending boundary. Fallback HTML sits inside this pair. */
const SUSPENSE_PENDING_BLOCK = /<!--\$\?-->[\s\S]*?<!--\/\$-->/g

/**
 * Visible Suspense fallback copy that hides the real archive from no-JS
 * crawlers. Do not treat glossary "Soil Loading Rate" or similar as a hit.
 */
const SUSPENSE_LOADING_PLACEHOLDER =
	/Loading(?: services| guides)?(?:\u2026|&hellip;|\.{3})/

const LOADING_PLACEHOLDER_ELEMENT =
	/<(?:section|div|p|span)\b[^>]*>\s*Loading(?: services| guides)?(?:\u2026|&hellip;|\.{3})\s*<\/(?:section|div|p|span)>/i

export function suspenseLoadingFallbacks(html: string): string[] {
	const markup = stripNonMarkup(html)
	const found: string[] = []
	for (const match of markup.matchAll(SUSPENSE_PENDING_BLOCK)) {
		const text = decodeHtmlText(match[0].replace(/<[^>]+>/g, " "))
			.replace(/\s+/g, " ")
			.trim()
		const hit = text.match(SUSPENSE_LOADING_PLACEHOLDER)
		if (hit?.[0]) found.push(hit[0])
	}
	if (found.length === 0 && LOADING_PLACEHOLDER_ELEMENT.test(markup)) {
		const hit = markup.match(SUSPENSE_LOADING_PLACEHOLDER)
		if (hit?.[0]) found.push(hit[0])
	}
	return found
}

export function hasSuspenseLoadingFallback(html: string) {
	return suspenseLoadingFallbacks(html).length > 0
}

export type HtmlBreadcrumb = {
	name: string
	href: string | null
}

export function extractBreadcrumbLabels(html: string): HtmlBreadcrumb[] {
	const markup = stripNonMarkup(html)
	const nav = markup.match(
		/<nav[^>]*aria-label=["']Breadcrumb["'][^>]*>([\s\S]*?)<\/nav>/i,
	)
	if (!nav?.[1]) return []
	const crumbs: HtmlBreadcrumb[] = []
	for (const match of nav[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
		const inner = match[1] ?? ""
		const href =
			inner.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i)?.[1] ?? null
		const name = decodeHtmlText(
			inner
				.replace(/<svg[\s\S]*?<\/svg>/gi, " ")
				.replace(/<[^>]+>/g, " ")
				.replace(/\s+/g, " ")
				.trim(),
		)
		if (name) crumbs.push({ name, href })
	}
	return crumbs
}

export function markdownAlternateHref(html: string) {
	for (const match of html.matchAll(/<link\b([^>]*)>/gi)) {
		const open = match[1] ?? ""
		const rel = attr(open, "rel") ?? ""
		const type = attr(open, "type") ?? ""
		if (!/\balternate\b/i.test(rel)) continue
		if (!/text\/markdown/i.test(type)) continue
		return attr(open, "href") ?? undefined
	}
	return undefined
}

export function visibleFaqHeadings(html: string) {
	const markup = stripNonMarkup(html)
	const headings: string[] = []
	for (const match of markup.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)) {
		const text = decodeHtmlText(
			(match[1] ?? "")
				.replace(/<[^>]+>/g, " ")
				.replace(/\s+/g, " ")
				.trim(),
		)
		if (/^(frequently asked questions|faq|questions people ask)$/i.test(text))
			headings.push(text)
	}
	return headings
}

export function visibleLead(html: string) {
	return visiblePageText(html).slice(0, 4000)
}

const skipHref = /^(?:mailto:|javascript:|data:|blob:|#$)/i

export const SITE_HOST = "wadesplumbingandseptic.com"
export const SITE_WWW_HOST = "www.wadesplumbingandseptic.com"

export function siteHostKind(hostname: string) {
	const host = hostname.toLowerCase()
	if (host === SITE_WWW_HOST) return "www" as const
	if (host === SITE_HOST) return "apex" as const
	return "other" as const
}

export function classifyHref(href: string) {
	const trimmed = href.trim()
	if (!trimmed) return { kind: "empty" as const }
	if (skipHref.test(trimmed)) return { kind: "skip" as const }
	if (trimmed.toLowerCase().startsWith("tel:")) return { kind: "tel" as const }
	if (trimmed.startsWith("#"))
		return { kind: "fragment" as const, href: trimmed }
	if (/^https?:\/\//i.test(trimmed))
		return { kind: "absolute" as const, href: trimmed }
	if (trimmed.startsWith("//"))
		return { kind: "protocol-relative" as const, href: trimmed }
	if (trimmed.startsWith("/"))
		return { kind: "internal" as const, href: trimmed }
	return { kind: "relative" as const, href: trimmed }
}

export function resolveInternalHref(
	href: string,
	pagePathname: string,
	origin: string,
) {
	const classified = classifyHref(href)
	if (
		classified.kind === "skip" ||
		classified.kind === "tel" ||
		classified.kind === "empty"
	)
		return null
	if (classified.kind === "fragment") {
		return { pathname: pagePathname, hash: classified.href.slice(1) }
	}

	const base = `${origin}${pagePathname === "/" ? "/" : pagePathname}`
	let url: URL
	try {
		if (classified.kind === "absolute") url = new URL(classified.href)
		else if (classified.kind === "protocol-relative")
			url = new URL(`http:${classified.href}`)
		else url = new URL(classified.href, base)
	} catch {
		return { pathname: href, hash: "", invalid: true as const }
	}

	if (classified.kind === "absolute") {
		const hostKind = siteHostKind(url.hostname)
		if (hostKind !== "other") {
			return {
				pathname: url.pathname || "/",
				hash: url.hash.slice(1),
				search: url.search,
				...(hostKind === "apex" ? { apex: true as const } : {}),
			}
		}
		if (url.origin !== origin) {
			return { pathname: url.pathname, hash: url.hash.slice(1), external: true }
		}
	}

	return {
		pathname: url.pathname || "/",
		hash: url.hash.slice(1),
		search: url.search,
	}
}

export function decodeFragment(hash: string) {
	try {
		return decodeURIComponent(hash)
	} catch {
		return hash
	}
}

export const INTER_FONT_PATH = "/fonts/inter-latin.woff2"

/** True when the document preloads the self-hosted Inter face. */
export function hasInterFontPreload(html: string) {
	for (const match of html.matchAll(/<link\b([^>]*)>/gi)) {
		const open = match[1] ?? ""
		if (attr(open, "rel") !== "preload") continue
		if (attr(open, "as") !== "font") continue
		const href = attr(open, "href") ?? ""
		if (href === INTER_FONT_PATH || href.startsWith(`${INTER_FONT_PATH}?`))
			return true
	}
	return false
}

/** Every external script src on the document, including module and async. */
export function scriptSrcs(html: string) {
	const srcs: string[] = []
	for (const match of html.matchAll(/<script\b([^>]*)>/gi)) {
		const open = match[1] ?? ""
		const src = attr(open, "src")
		if (src) srcs.push(src)
	}
	return srcs
}

/** Script src values that can delay first paint (no async, defer, module, or nomodule). */
export function blockingScriptSrcs(html: string) {
	const srcs: string[] = []
	for (const match of html.matchAll(/<script\b([^>]*)>/gi)) {
		const open = match[1] ?? ""
		const src = attr(open, "src")
		if (!src) continue
		if (/\basync\b/i.test(open) || /\bdefer\b/i.test(open)) continue
		if (/\bnomodule\b/i.test(open)) continue
		if ((attr(open, "type") ?? "").toLowerCase() === "module") continue
		srcs.push(src)
	}
	return srcs
}
