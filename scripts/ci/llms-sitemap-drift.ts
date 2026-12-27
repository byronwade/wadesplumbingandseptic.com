import assert from "node:assert/strict"
import Module from "node:module"

/*
 * lib/content, lib/sitemap, and the llms routes are Next server modules.
 * Stub runtime-only imports so this check can run under plain tsx.
 */
const load = (
	Module as typeof Module & {
		_load: (
			request: string,
			parent: NodeModule | null,
			isMain: boolean,
		) => unknown
	}
)._load

;(
	Module as typeof Module & {
		_load: (
			request: string,
			parent: NodeModule | null,
			isMain: boolean,
		) => unknown
	}
)._load = function patchedLoad(request, parent, isMain) {
	if (request === "server-only") return {}
	if (request === "next/cache") {
		return {
			cacheLife() {},
			cacheTag() {},
		}
	}
	return load(request, parent, isMain)
}

function missingFrom(label: string, required: string[], haystack: Set<string>) {
	return required
		.filter((path) => !haystack.has(path))
		.map((path) => `${label}: ${path}`)
}

async function main() {
	const {
		extractLlmsSitePaths,
		htmlPathnameFromMarkdown,
		isStaticSitePath,
		llmsFullAboutPathnames,
		llmsFullCategoryArchivePathnames,
		llmsFullFilePaths,
		llmsIndexFilePaths,
		llmsFullHomeownerGuidePathnames,
		markdownPageUrl,
	} = await import("../../lib/llms")
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const { siteConfig } = await import("../../lib/site")
	const extracted = extractLlmsSitePaths(
		`Website: ${siteConfig.url}
- [Facts](${siteConfig.url}/facts): Confirmed facts.
Source: ${siteConfig.url}/service-offerings/drain-cleaning`,
	)
	assert.deepEqual([...extracted].sort(), [
		"/",
		"/facts",
		"/service-offerings/drain-cleaning",
	])

	const { getAllRoutes } = await import("../../lib/content")
	const { buildSitemapEntries } = await import("../../lib/sitemap")
	const { serviceAreaLocations } = await import("../../lib/service-areas")
	const { cityServicePages, cityServicePath, publishedServiceAreaPathnames } =
		await import("../../lib/city-service-pages")
	const { leaksAndLogicChannel, leaksAndLogicEpisodes } =
		await import("../../lib/leaks-and-logic")
	const { getAllGlossaryEntries, glossaryTermPath } =
		await import("../../lib/glossary")
	const { guideCategorySlugs } = await import("../../lib/guide-categories")
	const { llmsTxtResponse: llmsGet } = await import("../../lib/llms-txt-body")
	const { siteRedirects } = await import("../../config/redirects")

	const { services, posts } = await getAllRoutes()
	const sitemapPaths = new Set(
		(await buildSitemapEntries()).map((entry) => {
			const path = entry.url.slice(siteConfig.url.length)
			return path === "" ? "/" : path
		}),
	)

	const liveServices = services
		.filter((service) => !service.noindex)
		.map((service) => `/service-offerings/${service.slug}`)
	const liveTowns = serviceAreaLocations.map((location) => location.href)
	const liveGuides = posts
		.filter((post) => !post.noindex)
		.map((post) => `/${post.slug}`)
	const liveCityServices = cityServicePages.map((page) =>
		cityServicePath(page.citySlug, page.serviceSlug),
	)
	const liveCategories = guideCategorySlugs.map((slug) => `/category/${slug}`)
	const glossaryEntries = await getAllGlossaryEntries()
	const liveGlossaryTerms = glossaryEntries.map(({ topic, term }) =>
		glossaryTermPath(topic, term.slug),
	)

	assert.ok(liveServices.length > 0, "expected published services")
	assert.ok(liveTowns.length > 0, "expected town hubs")
	assert.ok(liveGuides.length > 0, "expected indexable guides")
	assert.ok(liveCityServices.length > 0, "expected city x service pages")
	assert.equal(liveTowns.length, 30, "expected 30 town hubs")
	assert.equal(liveCityServices.length, 25, "expected 25 city-service spokes")
	assert.equal(
		publishedServiceAreaPathnames().length,
		55,
		"expected 55 published /service-area/* URLs",
	)
	assert.equal(liveTowns.length + liveCityServices.length, 55)
	assert.ok(liveCategories.length > 0, "expected guide category archives")
	assert.ok(glossaryEntries.length > 0, "expected glossary terms")

	const llms = await (await llmsGet()).text()
	const corpus = await buildLlmsFullCorpus()
	const llmsFull = `${corpus.hub}\n${corpus.union}`
	const llmsPaths = extractLlmsSitePaths(llms)
	const llmsFullPaths = extractLlmsSitePaths(llmsFull)
	const llmsHtmlPaths = new Set([...llmsPaths].map(htmlPathnameFromMarkdown))
	const llmsFullHtmlPaths = new Set(
		[...llmsFullPaths].map(htmlPathnameFromMarkdown),
	)

	const problems = [
		...missingFrom("sitemap missing service", liveServices, sitemapPaths),
		...missingFrom("sitemap missing town", liveTowns, sitemapPaths),
		...missingFrom("sitemap missing guide", liveGuides, sitemapPaths),
		...missingFrom(
			"sitemap missing city-service",
			liveCityServices,
			sitemapPaths,
		),
		...missingFrom("llms.txt missing service", liveServices, llmsHtmlPaths),
		...missingFrom("llms.txt missing town", liveTowns, llmsHtmlPaths),
		...missingFrom("llms.txt missing guide", liveGuides, llmsHtmlPaths),
		...missingFrom(
			"llms.txt missing city-service",
			liveCityServices,
			llmsHtmlPaths,
		),
		...missingFrom(
			"llms-full.txt missing service",
			liveServices,
			llmsFullHtmlPaths,
		),
		...missingFrom("llms-full.txt missing town", liveTowns, llmsFullHtmlPaths),
		...missingFrom(
			"llms-full.txt missing guide",
			liveGuides,
			llmsFullHtmlPaths,
		),
		...missingFrom(
			"llms-full.txt missing city-service",
			liveCityServices,
			llmsFullHtmlPaths,
		),
		...missingFrom(
			"llms.txt missing category archive",
			liveCategories,
			llmsHtmlPaths,
		),
		...missingFrom(
			"sitemap missing category archive",
			liveCategories,
			sitemapPaths,
		),
		...missingFrom(
			"llms.txt missing glossary term",
			liveGlossaryTerms,
			llmsHtmlPaths,
		),
		...missingFrom(
			"llms-full.txt missing glossary hub",
			["/glossary"],
			llmsFullHtmlPaths,
		),
		...missingFrom(
			"llms-full.txt missing glossary term",
			liveGlossaryTerms,
			llmsFullHtmlPaths,
		),
		...missingFrom(
			"llms-full.txt missing about page",
			[...llmsFullAboutPathnames],
			llmsFullHtmlPaths,
		),
		...missingFrom(
			"llms-full.txt missing category archive",
			liveCategories,
			llmsFullHtmlPaths,
		),
		...missingFrom(
			"llms-full.txt missing homeowner guide",
			[...llmsFullHomeownerGuidePathnames],
			llmsFullHtmlPaths,
		),
	]

	if (!llmsFull.includes("# About and policies"))
		problems.push("llms-full.txt missing # About and policies section")
	if (!llmsFull.includes("# Town guides"))
		problems.push("llms-full.txt missing # Town guides section")
	if (!llmsFull.includes("# Compare and maintenance"))
		problems.push("llms-full.txt missing # Compare and maintenance section")
	if (!llmsFull.includes("# Glossary"))
		problems.push("llms-full.txt missing # Glossary section")
	if (!llmsFull.includes(`Source: ${siteConfig.url}/glossary`))
		problems.push("llms-full.txt missing glossary Source line")
	for (const path of llmsFullAboutPathnames) {
		if (!llmsFull.includes(`Source: ${siteConfig.url}${path}`))
			problems.push(`llms-full.txt missing about body ${path}`)
	}
	for (const path of llmsFullCategoryArchivePathnames) {
		if (!llmsFull.includes(`Source: ${siteConfig.url}${path}`))
			problems.push(`llms-full.txt missing category archive body ${path}`)
	}
	if (!llms.includes("## Plumbing glossary"))
		problems.push("llms.txt missing ## Plumbing glossary section")
	if (!llms.includes("## Septic glossary"))
		problems.push("llms.txt missing ## Septic glossary section")
	for (const { topic, term } of glossaryEntries) {
		const termPath = glossaryTermPath(topic, term.slug)
		if (!llmsFull.includes(`[${term.term}](`))
			problems.push(`llms-full.txt missing glossary term ${term.slug}`)
		if (!llmsFull.includes(markdownPageUrl(termPath)))
			problems.push(`llms-full.txt missing glossary term link ${term.slug}`)
		if (!llmsFull.includes(`Source: ${siteConfig.url}${termPath}`))
			problems.push(`llms-full.txt missing glossary term body ${term.slug}`)
		if (!llmsFull.includes(term.localContext))
			problems.push(
				`llms-full.txt missing glossary term Santa Cruz County copy ${term.slug}`,
			)
	}
	const glossarySection = corpus.sections.glossary
	if (glossarySection.includes("# Glossary")) {
		const countyHeadings = [
			...glossarySection.matchAll(/^### Santa Cruz County$/gm),
		]
		if (countyHeadings.length !== liveGlossaryTerms.length) {
			problems.push(
				`llms-full.txt glossary Santa Cruz County headings ${countyHeadings.length}, expected ${liveGlossaryTerms.length}`,
			)
		}
		if (glossarySection.includes("### Related services"))
			problems.push(
				"llms-full.txt glossary terms still include Related services",
			)
		if (glossarySection.includes("### Related terms"))
			problems.push("llms-full.txt glossary terms still include Related terms")
	} else {
		problems.push("llms-full.txt missing glossary section bounds")
	}
	for (const path of liveGuides) {
		if (!llmsFull.includes(`Source: ${siteConfig.url}${path}`))
			problems.push(`llms-full.txt missing guide body ${path}`)
	}
	for (const path of liveTowns) {
		if (!llmsFull.includes(`Source: ${siteConfig.url}${path}`))
			problems.push(`llms-full.txt missing town body ${path}`)
	}
	for (const path of llmsFullHomeownerGuidePathnames) {
		if (!llmsFull.includes(`Source: ${siteConfig.url}${path}`))
			problems.push(`llms-full.txt missing homeowner guide body ${path}`)
	}
	const townSection = corpus.sections.towns
	if (townSection.includes("# Town guides")) {
		const plumbingHeadings = [
			...townSection.matchAll(/^### Plumbing Wade's does /gm),
		]
		if (plumbingHeadings.length !== liveTowns.length) {
			problems.push(
				`llms-full.txt town plumbing headings ${plumbingHeadings.length}, expected ${liveTowns.length}`,
			)
		}
		if (townSection.includes("Questions people ask"))
			problems.push(
				"llms-full.txt town guides still include Questions people ask",
			)
		if (townSection.includes("Frequently Asked Questions"))
			problems.push(
				"llms-full.txt town guides still include Frequently Asked Questions",
			)
		if (townSection.includes("Nearby communities we serve"))
			problems.push(
				"llms-full.txt town guides still include Nearby communities we serve",
			)
	}

	const listedCompanyPages = [
		"/rebates",
		"/careers",
		"/careers/licensed-plumber",
		"/careers/septic-system-installer",
		"/careers/customer-service-representative",
		"/privacy-policy",
		"/terms-of-service",
	]
	problems.push(
		...missingFrom(
			"llms.txt missing company page",
			listedCompanyPages,
			llmsHtmlPaths,
		),
	)
	const { RANKED_ARCHIVE_PATHNAMES } = await import("../../lib/seo")
	for (const path of RANKED_ARCHIVE_PATHNAMES) {
		if (sitemapPaths.has(path))
			problems.push(`sitemap includes thin ranking view ${path}`)
		if (llmsHtmlPaths.has(path) || llmsPaths.has(path))
			problems.push(`llms.txt names thin ranking view ${path}`)
	}

	const pumpingPaths = [
		"/service-offerings/septic-pumping",
		"/service-offerings/septic-tank-cleaning-and-pumping",
		"/services/septic-pumping",
		"/septic-pumping-essentials-santa-cruz",
	]
	for (const path of pumpingPaths) {
		if (sitemapPaths.has(path))
			problems.push(`sitemap includes retired pumping URL ${path}`)
		if (llmsHtmlPaths.has(path) || llmsPaths.has(path))
			problems.push(`llms.txt names retired pumping URL ${path}`)
		if (llmsFullHtmlPaths.has(path) || llmsFullPaths.has(path))
			problems.push(`llms-full.txt names retired pumping URL ${path}`)
	}

	const staticRedirectSources = siteRedirects.flatMap((rule) => {
		if ("has" in rule && rule.has) return []
		const source = rule.source
		if (source.includes(":") || source.includes("*")) return []
		return [source]
	})
	for (const source of staticRedirectSources) {
		if (sitemapPaths.has(source))
			problems.push(`sitemap includes redirected URL ${source}`)
		if (llmsHtmlPaths.has(source))
			problems.push(`llms.txt names redirected URL ${source}`)
	}

	for (const pathname of llmsIndexFilePaths()) {
		if (sitemapPaths.has(pathname))
			problems.push(`sitemap should not list ${pathname}`)
	}
	for (const pathname of llmsFullFilePaths()) {
		if (
			!llms.includes(`${siteConfig.url}${pathname}`) &&
			pathname !== "/llms.txt"
		)
			problems.push(`llms.txt missing ${pathname}`)
		if (
			pathname !== "/llms-full.txt" &&
			!corpus.hub.includes(`${siteConfig.url}${pathname}`)
		)
			problems.push(`llms-full hub missing ${pathname}`)
	}

	const allowedLlmsOnly = new Set(["/llms.txt", ...llmsFullFilePaths()])
	for (const path of llmsPaths) {
		const htmlPath = htmlPathnameFromMarkdown(path)
		if (allowedLlmsOnly.has(htmlPath)) continue
		if (isStaticSitePath(htmlPath) || isStaticSitePath(path)) continue
		if (!sitemapPaths.has(htmlPath))
			problems.push(`llms.txt names a URL that is not in the sitemap: ${path}`)
		if (htmlPath.startsWith("/services/"))
			problems.push(
				`llms.txt names a /services alias instead of the canonical URL: ${path}`,
			)
	}
	for (const path of llmsFullPaths) {
		const htmlPath = htmlPathnameFromMarkdown(path)
		if (allowedLlmsOnly.has(htmlPath)) continue
		if (isStaticSitePath(htmlPath) || isStaticSitePath(path)) continue
		if (!sitemapPaths.has(htmlPath))
			problems.push(
				`llms-full.txt names a URL that is not in the sitemap: ${path}`,
			)
	}

	if (!llms.includes(leaksAndLogicChannel.url))
		problems.push("llms.txt missing Leaks & Logic YouTube channel")
	if (!llmsFull.includes(leaksAndLogicChannel.url))
		problems.push("llms-full.txt missing Leaks & Logic YouTube channel")
	if (!llmsHtmlPaths.has("/about-us"))
		problems.push("llms.txt missing /about-us")
	if (!llmsHtmlPaths.has("/facts")) problems.push("llms.txt missing /facts")
	if (!llmsHtmlPaths.has("/leaks-and-logic"))
		problems.push("llms.txt missing /leaks-and-logic")
	if (!llmsHtmlPaths.has("/compare")) problems.push("llms.txt missing /compare")
	if (!sitemapPaths.has("/compare")) problems.push("sitemap missing /compare")
	if (!llmsFullHtmlPaths.has("/compare"))
		problems.push("llms-full.txt missing /compare")
	if (!llmsFull.includes(`Source: ${siteConfig.url}/compare`))
		problems.push("llms-full.txt missing /compare body")
	if (!llmsFullHtmlPaths.has("/about-us"))
		problems.push("llms-full.txt missing /about-us")
	if (!llmsFull.includes(`Source: ${siteConfig.url}/facts`))
		problems.push("llms-full.txt missing /facts body")
	for (const episode of leaksAndLogicEpisodes) {
		const path = `/${episode.slug}`
		if (!llmsHtmlPaths.has(path))
			problems.push(`llms.txt missing Leaks & Logic article ${path}`)
		if (!llmsFull.includes(`Source: ${siteConfig.url}${path}`))
			problems.push(`llms-full.txt missing Leaks & Logic article body ${path}`)
	}

	assert.deepEqual(problems, [])
	console.log(
		`llms/sitemap/route drift check passed (${liveServices.length} services, ${liveTowns.length} towns, ${liveGuides.length} guides, ${liveCityServices.length} city-service pages, ${liveCategories.length} category archives, ${llmsFullAboutPathnames.length} about pages, ${llmsFullHomeownerGuidePathnames.length} homeowner guides, ${glossaryEntries.length} glossary terms, ${sitemapPaths.size} sitemap URLs)`,
	)
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
