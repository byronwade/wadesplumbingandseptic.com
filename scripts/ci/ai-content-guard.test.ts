import assert from "node:assert/strict"
import Module from "node:module"
import test from "node:test"

import { cityServiceFaqs } from "../../lib/answer-first"
import { cityServicePages, getCityLocation } from "../../lib/city-service-pages"
import { faqs as homeFaqs } from "../../lib/home-content"
import { factsFaqs, townAssistantFaqs } from "../../lib/public-facts"
import {
	aboutPageJsonLd,
	contactPageJsonLd,
	articleJsonLd,
	companyFactsJsonLd,
	extractFaqPairs,
	faqPageJsonLd,
	founderPersonJsonLd,
	listedServicesJsonLd,
	localBusinessJsonLd,
	serviceAreaJsonLd,
	serviceFaqJsonLd,
	serviceJsonLd,
	websiteJsonLd,
} from "../../lib/seo"
import { extractServiceFaqs } from "../../lib/service-sections"
import { siteConfig } from "../../lib/site"
import { businessFactIssues, jsonLdBusinessFactIssues } from "./business-facts"

/*
 * lib/content, markdown twins, and the llms routes are Next server modules.
 * Stub runtime-only imports so this guard can run under plain tsx.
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

function recordIssues(errors: string[], label: string, issues: string[]) {
	for (const issue of issues) errors.push(`${label}: ${issue}`)
}

test("llms.txt lists each URL once, keeping the featured copy", async () => {
	const { llmsTxtResponse } = await import("../../lib/llms-txt-body")
	const {
		duplicateLlmsListingHrefs,
		markdownPageUrl,
		selectIndexableGuides,
		selectRecentGuides,
	} = await import("../../lib/llms")
	const { bestGuideHrefs, keyPages } = await import("../../lib/public-facts")
	const { getAllRoutes } = await import("../../lib/content")

	const body = await (await llmsTxtResponse()).text()
	assert.deepEqual(duplicateLlmsListingHrefs(body), [])

	assert.ok(body.includes("## Best guides"))
	assert.ok(body.includes("## Recent guides"))
	assert.ok(body.includes("## Guides"))
	assert.ok(body.includes("## Important pages"))

	for (const href of bestGuideHrefs)
		assert.ok(body.includes(markdownPageUrl(href)), href)

	const { posts } = await getAllRoutes()
	for (const guide of selectRecentGuides(posts))
		assert.ok(body.includes(markdownPageUrl(`/${guide.slug}`)), guide.slug)
	for (const guide of selectIndexableGuides(posts))
		assert.ok(body.includes(markdownPageUrl(`/${guide.slug}`)), guide.slug)
	for (const page of keyPages)
		assert.ok(body.includes(markdownPageUrl(page.href)), page.href)

	const { guideCategorySlugs } = await import("../../lib/guide-categories")
	for (const slug of guideCategorySlugs) {
		assert.ok(
			body.includes(markdownPageUrl(`/category/${slug}`)),
			`/category/${slug}.md`,
		)
		assert.equal(
			body.split(markdownPageUrl(`/category/${slug}`)).length - 1,
			1,
			`/category/${slug}.md should appear once`,
		)
	}

	assert.equal(
		body.split(markdownPageUrl("/services")).length - 1,
		1,
		"/services.md should appear once",
	)
	assert.equal(
		body.split(markdownPageUrl("/glossary")).length - 1,
		1,
		"/glossary.md should appear once",
	)
	assert.equal(
		body.split(markdownPageUrl("/expert-tips")).length - 1,
		1,
		"/expert-tips.md should appear once",
	)
})

test("llms.txt, llms-full.txt, markdown twins, and JSON-LD have no banned claims", async () => {
	const errors: string[] = []
	const { llmsTxtResponse: llmsGet } = await import("../../lib/llms-txt-body")
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const { markdownForPathname } = await import("../../lib/markdown-page")
	const { htmlPathnameFromMarkdown } = await import("../../lib/llms")
	const { buildSitemapEntries } = await import("../../lib/sitemap")
	const { getAllRoutes } = await import("../../lib/content")
	const { serviceAreaLocations } = await import("../../lib/service-areas")

	const llms = await (await llmsGet()).text()
	const corpus = await buildLlmsFullCorpus()
	recordIssues(errors, "llms.txt", businessFactIssues(llms))
	for (const file of corpus.files)
		recordIssues(errors, file.path, businessFactIssues(file.body))

	for (const entry of await buildSitemapEntries()) {
		const pathname = entry.url.slice(siteConfig.url.length) || "/"
		if (/\.(?:txt|xml|json)$/i.test(pathname)) continue
		const page = await markdownForPathname(pathname)
		if (!page) {
			errors.push(`${pathname}: missing markdown twin`)
			continue
		}
		recordIssues(
			errors,
			`${htmlPathnameFromMarkdown(pathname)}.md`,
			businessFactIssues(page.body),
		)
	}

	const { services, posts, pages } = await getAllRoutes()
	recordIssues(
		errors,
		"LocalBusiness JSON-LD",
		jsonLdBusinessFactIssues(localBusinessJsonLd(services)),
	)
	recordIssues(
		errors,
		"WebSite JSON-LD",
		jsonLdBusinessFactIssues(websiteJsonLd()),
	)
	recordIssues(
		errors,
		"founder Person JSON-LD",
		jsonLdBusinessFactIssues(founderPersonJsonLd()),
	)
	const aboutUs = pages.find((page) => page.slug === "about-us")
	if (!aboutUs) errors.push("about-us page missing")
	else
		recordIssues(
			errors,
			"AboutPage JSON-LD",
			jsonLdBusinessFactIssues(aboutPageJsonLd(aboutUs)),
		)
	const contact = pages.find((page) => page.slug === "contact")
	if (!contact) errors.push("contact page missing")
	else
		recordIssues(
			errors,
			"ContactPage JSON-LD",
			jsonLdBusinessFactIssues(contactPageJsonLd(contact)),
		)
	recordIssues(
		errors,
		"homepage FAQPage JSON-LD",
		jsonLdBusinessFactIssues(faqPageJsonLd(homeFaqs)),
	)
	recordIssues(
		errors,
		"facts FAQPage JSON-LD",
		jsonLdBusinessFactIssues(faqPageJsonLd(factsFaqs())),
	)
	recordIssues(
		errors,
		"company facts JSON-LD",
		jsonLdBusinessFactIssues(companyFactsJsonLd()),
	)
	recordIssues(
		errors,
		"listed services JSON-LD",
		jsonLdBusinessFactIssues(
			listedServicesJsonLd(
				services.map((service) => ({
					slug: service.slug,
					title: service.title,
					description: service.description,
				})),
			),
		),
	)

	for (const service of services) {
		recordIssues(
			errors,
			`service JSON-LD ${service.slug}`,
			jsonLdBusinessFactIssues(serviceJsonLd(service)),
		)
		const faqSchema = serviceFaqJsonLd(extractServiceFaqs(service.content).faqs)
		if (faqSchema)
			recordIssues(
				errors,
				`service FAQ JSON-LD ${service.slug}`,
				jsonLdBusinessFactIssues(faqSchema),
			)
	}

	for (const post of posts) {
		if (post.noindex) continue
		recordIssues(
			errors,
			`article JSON-LD ${post.slug}`,
			jsonLdBusinessFactIssues(articleJsonLd(post)),
		)
		const pairs = extractFaqPairs(post.content)
		if (pairs.length)
			recordIssues(
				errors,
				`post FAQ JSON-LD ${post.slug}`,
				jsonLdBusinessFactIssues(faqPageJsonLd(pairs)),
			)
	}

	for (const location of serviceAreaLocations) {
		const document = pages.find((page) => `/${page.slug}` === location.href)
		if (!document) {
			errors.push(`town JSON-LD missing page for ${location.href}`)
			continue
		}
		recordIssues(
			errors,
			`town service JSON-LD ${location.slug}`,
			jsonLdBusinessFactIssues(serviceAreaJsonLd(document, location.name)),
		)
		recordIssues(
			errors,
			`town FAQ JSON-LD ${location.slug}`,
			jsonLdBusinessFactIssues(faqPageJsonLd(townAssistantFaqs(location))),
		)
	}

	for (const page of cityServicePages) {
		const location = getCityLocation(page.citySlug)
		if (!location) {
			errors.push(`city-service JSON-LD missing town ${page.citySlug}`)
			continue
		}
		const faqs = cityServiceFaqs(
			page.serviceTitle,
			location,
			page.localAngle,
			page.commonIssues,
			page.faq,
		)
		const faqSchema = serviceFaqJsonLd(faqs)
		if (faqSchema)
			recordIssues(
				errors,
				`city-service FAQ JSON-LD ${page.citySlug}/${page.serviceSlug}`,
				jsonLdBusinessFactIssues(faqSchema),
			)
		recordIssues(
			errors,
			`city-service copy ${page.citySlug}/${page.serviceSlug}`,
			businessFactIssues(
				[
					page.localAngle,
					page.localDetail,
					page.localHeading,
					page.permitNote,
					page.metaDescription,
					...page.commonIssues,
					...(page.faq ?? []).flatMap((item) => [item.question, item.answer]),
				]
					.filter(Boolean)
					.join("\n"),
			),
		)
	}

	assert.deepEqual(errors, [])
})
