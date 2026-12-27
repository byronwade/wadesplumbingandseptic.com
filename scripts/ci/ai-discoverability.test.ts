import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import {
	LISTED_SERVICE_CATALOG_LIMIT,
	areaServedDriftIssues,
	extractFaqPairs,
	forbiddenCountywideAreaNames,
	listedServicesJsonLd,
	localBusinessJsonLd,
	offerCatalogDriftIssues,
} from "../../lib/seo"
import {
	listedServicePages,
	orderedListedServices,
} from "../../lib/service-listings"
import {
	cityServicePages,
	publishedServiceAreaPathnames,
} from "../../lib/city-service-pages"
import {
	coverageDependsOnAddress,
	serviceAreaCountyOrder,
	serviceAreaLocations,
} from "../../lib/service-areas"
import { siteConfig } from "../../lib/site"
import { oneLineSummary } from "../../lib/llms"
import { townAssistantFaqs } from "../../lib/public-facts"
import { welcomedCrawlers } from "../../lib/robots"

type Loader = (
	request: string,
	parent: NodeModule | null,
	isMain: boolean,
) => unknown
const moduleWithLoad = Module as typeof Module & { _load: Loader }
const load = moduleWithLoad._load
moduleWithLoad._load = function patchedLoad(request, parent, isMain) {
	if (request === "server-only") return {}
	if (request === "next/cache") return { cacheLife() {}, cacheTag() {} }
	return load(request, parent, isMain)
}

test("robots.txt welcomes the named AI crawlers", () => {
	for (const bot of [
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
	]) {
		assert.ok(welcomedCrawlers.includes(bot), bot)
	}
})

test("areaServed matches the town hub list and never names Monterey or Santa Clara countywide", () => {
	const areas = localBusinessJsonLd().areaServed
	assert.deepEqual(areaServedDriftIssues(areas), [])
	assert.equal(areas.length, serviceAreaLocations.length + 1)
	assert.equal(serviceAreaLocations.length, 30)
	assert.equal(cityServicePages.length, 25)
	assert.equal(publishedServiceAreaPathnames().length, 55)
	assert.deepEqual(localBusinessJsonLd().founder, {
		"@id": `${siteConfig.url}/#byron-wade`,
	})
	for (const forbidden of forbiddenCountywideAreaNames) {
		assert.ok(
			!areas.some((area) => (area as { name?: string }).name === forbidden),
			forbidden,
		)
	}
	const lasLomas = serviceAreaLocations.find(
		(item) => item.slug === "las-lomas",
	)
	assert.ok(lasLomas)
	assert.equal(lasLomas.county, "Monterey County")
	assert.equal(coverageDependsOnAddress(lasLomas), true)
	assert.deepEqual(
		[...new Set(serviceAreaLocations.map((item) => item.county))].sort(),
		[...serviceAreaCountyOrder].slice().sort(),
	)
	assert.ok(siteConfig.serviceArea.includes("Las Lomas"))
	assert.ok(siteConfig.serviceArea.includes("Los Gatos"))
	assert.ok(siteConfig.serviceArea.includes("Saratoga"))
	assert.doesNotMatch(siteConfig.serviceArea, /all of Monterey/i)
	assert.doesNotMatch(siteConfig.serviceArea, /Santa Clara County, CA/)
})

test("hasOfferCatalog and service ItemList match live service pages", () => {
	const services = listedServicePages()
	assert.ok(services.length > 20)
	assert.ok(services.length <= LISTED_SERVICE_CATALOG_LIMIT)
	assert.ok(!services.some((service) => /pumping/i.test(service.slug)))
	assert.deepEqual(
		offerCatalogDriftIssues(localBusinessJsonLd().hasOfferCatalog, services),
		[],
	)
	const listed = listedServicesJsonLd(orderedListedServices(services))
	const urls = listed.itemListElement.map(
		(item: { url: string }) => item.url,
	) as string[]
	assert.equal(urls.length, services.length)
	for (const service of services) {
		assert.ok(
			urls.includes(`${siteConfig.url}/service-offerings/${service.slug}`),
			service.slug,
		)
	}
	assert.ok(!urls.some((url) => /septic-pumping/i.test(url)))
})

test("llms.txt lists every live service, town, and guide once with the current summary", async () => {
	const { llmsTxtResponse } = await import("../../lib/llms-txt-body")
	const { duplicateLlmsListingHrefs, markdownPageUrl } =
		await import("../../lib/llms")
	const { getAllRoutes } = await import("../../lib/content")
	const { selectIndexableGuides } = await import("../../lib/llms")

	const body = await (await llmsTxtResponse()).text()
	assert.deepEqual(duplicateLlmsListingHrefs(body), [])
	assert.ok(body.includes(`Service area: ${siteConfig.serviceArea}`))
	assert.ok(body.includes("Las Lomas"))
	assert.doesNotMatch(body, /septic-pumping/)
	assert.doesNotMatch(body, /\/services\/septic-pumping/)

	const { services, posts } = await getAllRoutes()
	for (const service of services.filter((item) => !item.noindex)) {
		const href = markdownPageUrl(`/service-offerings/${service.slug}`)
		assert.equal(body.split(href).length - 1, 1, href)
		const summary = oneLineSummary(service.description)
		if (summary) assert.ok(body.includes(summary), service.slug)
	}
	for (const location of serviceAreaLocations) {
		const href = markdownPageUrl(location.href)
		assert.equal(body.split(href).length - 1, 1, href)
	}
	for (const guide of selectIndexableGuides(posts)) {
		const href = markdownPageUrl(`/${guide.slug}`)
		assert.equal(body.split(href).length - 1, 1, href)
	}
	assert.ok(body.includes("## Plumbing glossary"))
	assert.ok(body.includes("## Septic glossary"))
	const { getAllGlossaryEntries, glossaryTermPath } =
		await import("../../lib/glossary")
	const glossaryEntries = await getAllGlossaryEntries()
	assert.equal(glossaryEntries.length, 96, "expected 96 glossary terms")
	for (const { topic, term } of glossaryEntries) {
		const href = markdownPageUrl(glossaryTermPath(topic, term.slug))
		assert.equal(body.split(href).length - 1, 1, href)
	}
})

test("markdown twins match current titles and town FAQs; /review has no twin", async () => {
	const { markdownForPathname } = await import("../../lib/markdown-page")
	const { getAllRoutes } = await import("../../lib/content")
	const { pages, services } = await getAllRoutes()

	assert.equal(await markdownForPathname("/review"), null)

	for (const service of services.filter((item) => !item.noindex)) {
		const page = await markdownForPathname(`/service-offerings/${service.slug}`)
		assert.ok(page, service.slug)
		assert.ok(page.body.startsWith(`# ${service.title}`), service.slug)
		assert.ok(page.body.includes(service.title), service.slug)
	}

	for (const location of serviceAreaLocations) {
		const document = pages.find((page) => `/${page.slug}` === location.href)
		assert.ok(document, location.href)
		const page = await markdownForPathname(location.href)
		assert.ok(page, location.href)
		assert.ok(page.body.startsWith(`# ${document.title}`), location.href)
		for (const faq of townAssistantFaqs(location)) {
			assert.ok(page.body.includes(faq.question), faq.question)
		}
		if (coverageDependsOnAddress(location)) {
			assert.ok(
				page.body.includes("selected addresses"),
				`${location.slug} markdown must say selected coverage`,
			)
		}
	}

	const lasLomas = await markdownForPathname(
		"/service-area/las-lomas-ca-plumbing-septic-services",
	)
	assert.ok(lasLomas)
	assert.ok(lasLomas.body.includes("Monterey County"), lasLomas.body)
	assert.ok(lasLomas.body.includes("selected addresses"), lasLomas.body)
})

test("sitemap lastmod is at least the frontmatter updated day for refreshed pages", async () => {
	const { buildSitemapEntries, dateOnlyLastmod } =
		await import("../../lib/sitemap")
	const entries = await buildSitemapEntries()
	const lastmodByPath = new Map(
		entries.map((entry) => {
			const pathname = entry.url.slice(siteConfig.url.length) || "/"
			return [pathname, dateOnlyLastmod(entry.lastModified)]
		}),
	)

	const problems: string[] = []
	function checkDir(dir: string, toPath: (slug: string) => string) {
		for (const name of fs.readdirSync(dir)) {
			if (!name.endsWith(".md")) continue
			const { data } = matter(fs.readFileSync(path.join(dir, name), "utf8"))
			if (data.noindex) continue
			const updated = dateOnlyLastmod(data.updated ?? data.date)
			if (!updated) continue
			const pathname = toPath(name.replace(/\.md$/, ""))
			const lastmod = lastmodByPath.get(pathname)
			if (!lastmod) {
				problems.push(`${pathname}: missing sitemap lastmod`)
				continue
			}
			if (lastmod < updated)
				problems.push(
					`${pathname}: sitemap lastmod ${lastmod} is older than updated ${updated}`,
				)
		}
	}
	checkDir("content/services", (slug) => `/service-offerings/${slug}`)
	checkDir("content/pages/service-area", (slug) => `/service-area/${slug}`)
	checkDir("content/posts", (slug) => `/${slug}`)
	assert.deepEqual(problems, [])
})

test("authored FAQ pairs on town hubs still parse from the current markdown", () => {
	for (const location of serviceAreaLocations) {
		const raw = fs.readFileSync(
			path.join("content/pages", `${location.href.slice(1)}.md`),
			"utf8",
		)
		const { content } = matter(raw)
		const pairs = extractFaqPairs(content)
		assert.ok(pairs.length >= 3, location.slug)
		assert.ok(
			pairs.some(
				(pair) => /pump/i.test(pair.question) || /pump/i.test(pair.answer),
			),
			`${location.slug} should still say Wade's does not pump tanks`,
		)
	}
})
