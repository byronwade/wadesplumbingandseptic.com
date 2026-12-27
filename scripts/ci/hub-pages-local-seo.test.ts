import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { GoogleReviewInvite } from "../../components/google-reviews"
import {
	TITLE_MAX,
	TITLE_SUFFIX,
	businessId,
	collectionPageJsonLd,
	documentTitle,
	extractFaqPairs,
} from "../../lib/seo"
import { serviceAreaLocations, serviceAreasHub } from "../../lib/service-areas"
import { siteConfig } from "../../lib/site"

function pageFrontmatter(slug: string) {
	const file = path.join("content", "pages", `${slug}.md`)
	const raw = fs.readFileSync(file, "utf8")
	const { data, content } = matter(raw)
	return {
		file,
		title: String(data.title ?? "").trim(),
		description: String(data.description ?? "")
			.replace(/\s+/g, " ")
			.trim(),
		content,
	}
}

function renderedTitle(title: string) {
	const meta = documentTitle(title)
	if (typeof meta === "string") return `${meta}${TITLE_SUFFIX}`
	if (meta && typeof meta === "object" && "absolute" in meta)
		return String(meta.absolute)
	return title
}

const hubTitles = {
	faq: "Santa Cruz County Plumbing FAQ",
	testimonials: "Santa Cruz County Reviews",
	"septic-solutions": "Septic Work in Santa Cruz County",
	financing: "Financing in Santa Cruz County",
	warranties: "Warranties in Santa Cruz County",
	rebates: "Rebates in Santa Cruz County",
	"service-areas": serviceAreasHub.title,
} as const

test("trust and directory hub SERP titles name Santa Cruz County and fit 60 characters", () => {
	for (const [slug, expected] of Object.entries(hubTitles)) {
		const page = pageFrontmatter(slug)
		assert.equal(page.title, expected, slug)
		assert.match(page.title, /Santa Cruz County/)
		const serped = renderedTitle(page.title)
		assert.ok(
			serped.length <= TITLE_MAX,
			`${slug}: rendered title is ${serped.length} characters: ${serped}`,
		)
		assert.doesNotMatch(
			page.title,
			/Satisfaction guaranteed|Since 2005|Fast response/,
		)
		assert.doesNotMatch(page.title, /24\s*\/\s*7|\bemergenc(?:y|ies)\b/i)
		assert.doesNotMatch(page.title, /\bpump/i)
	}
})

test("/service-areas JSON-LD is a CollectionPage ItemList of every town hub", () => {
	const source = fs.readFileSync("src/routes/_site/service-areas.tsx", "utf8")
	assert.match(source, /collectionPageJsonLd/)
	assert.doesNotMatch(source, /webPageJsonLd/)
	assert.match(source, /title: serviceAreasHub.title/)
	assert.match(source, /name: serviceAreasHub.title/)

	const items = serviceAreaLocations.map((location) => ({
		name: location.name,
		path: location.href,
	}))
	const node = collectionPageJsonLd({
		name: serviceAreasHub.title,
		description: serviceAreasHub.description,
		pathname: "/service-areas",
		items,
	})
	assert.equal(node["@type"], "CollectionPage")
	assert.deepEqual(node.about, { "@id": businessId })
	assert.equal(node.about["@id"], `${siteConfig.url}/#business`)
	const list = node.mainEntity as {
		"@type": string
		numberOfItems: number
		itemListElement: Array<{
			"@type": string
			position: number
			name: string
			url: string
		}>
	}
	assert.equal(list["@type"], "ItemList")
	assert.equal(list.numberOfItems, serviceAreaLocations.length)
	assert.equal(list.itemListElement.length, serviceAreaLocations.length)
	for (const [index, location] of serviceAreaLocations.entries()) {
		const item = list.itemListElement[index]
		assert.ok(item, location.slug)
		assert.equal(item.position, index + 1)
		assert.equal(item.name, location.name)
		assert.equal(item.url, `${siteConfig.url}${location.href}`)
		assert.match(item.url, /\/service-area\//)
	}
	assert.match(source, /"@type": "Service"/)
	assert.match(source, /provider: \{ "@id": businessId \}/)
	assert.match(source, /breadcrumbJsonLd/)
})

test("/service-areas.md twin uses the same Santa Cruz County hub title as HTML", () => {
	const markdownSource = fs.readFileSync("lib/markdown-page.ts", "utf8")
	assert.match(markdownSource, /wrapPage\(serviceAreasHub\.title/)
	assert.doesNotMatch(
		markdownSource,
		/wrapPage\("Plumbing & Septic Service Areas"/,
	)

	const pageSource = fs.readFileSync(
		"src/routes/_site/service-areas.tsx",
		"utf8",
	)
	assert.match(pageSource, /title: serviceAreasHub.title/)
	assert.equal(serviceAreasHub.title, "Santa Cruz County Service Areas")
	assert.equal(pageFrontmatter("service-areas").title, serviceAreasHub.title)
})

test("/testimonials surfaces the Google review CTA without invented ratings", () => {
	const page = pageFrontmatter("testimonials")
	assert.match(page.content, /^## Leave a Google review\s*$/m)
	assert.ok(page.content.includes(siteConfig.googleReviewUrl))
	assert.ok(page.content.includes("/review"))
	assert.match(page.content, /Leave us a Google review/)
	assert.match(page.content, /do not publish star ratings or review counts/i)
	assert.doesNotMatch(page.content, /\b\d+(?:\.\d+)?\s*stars?\b/i)
	assert.doesNotMatch(page.content, /aggregateRating|reviewCount/i)

	const invite = renderToStaticMarkup(
		createElement(GoogleReviewInvite, {
			message:
				"If we recently finished plumbing or septic work at your Santa Cruz County home, leave us a Google review.",
		}),
	)
	assert.ok(invite.includes('href="/review"'), invite)
	assert.ok(invite.includes("Leave us a Google review"), invite)
	assert.doesNotMatch(invite, /★|star rating|AggregateRating|review count/i)

	const contentPage = fs.readFileSync("components/content-page.tsx", "utf8")
	assert.match(contentPage, /document\.slug === "testimonials"/)
	assert.match(contentPage, /GoogleReviewInvite/)
})

test("/septic-solutions states installs, inspections, repairs, and no pumping up front", () => {
	const page = pageFrontmatter("septic-solutions")
	assert.match(page.content, /^## Quick reference\s*$/m)
	const intro = page.content.split(/^## /m)[0] ?? ""
	const quick = page.content.split(/^## Quick reference\s*$/m)[1] ?? ""
	const lead = `${intro}\n${quick.split(/^## /m)[0] ?? ""}`
	assert.match(lead, /conventional/i)
	assert.match(lead, /engineered/i)
	assert.match(lead, /engineer/i)
	assert.match(lead, /inspect/i)
	assert.match(lead, /repair/i)
	assert.match(lead, /does not (offer septic tank pumping|pump tanks)/i)
	assert.doesNotMatch(lead, /we pump|pumping as a service/i)

	const contentPage = fs.readFileSync("components/content-page.tsx", "utf8")
	assert.match(
		contentPage,
		/conventional and engineered septic installation, inspections, and drainfield repairs/,
	)
})

test("/financing, /warranties, and /rebates keep FAQPage-ready Q&As", () => {
	for (const slug of ["financing", "warranties", "rebates"] as const) {
		const page = pageFrontmatter(slug)
		assert.match(page.content, /^## Frequently Asked Questions\s*$/m, slug)
		const pairs = extractFaqPairs(page.content)
		assert.ok(
			pairs.length >= 2,
			`${slug}: expected FAQ pairs, got ${pairs.length}`,
		)
		for (const pair of pairs) {
			assert.ok(pair.question.endsWith("?"), `${slug}: ${pair.question}`)
			assert.ok(
				pair.answer.length > 20,
				`${slug}: thin answer ${pair.question}`,
			)
			assert.doesNotMatch(
				pair.answer,
				/Satisfaction guaranteed|Since 2005|Fast response/,
			)
			assert.doesNotMatch(pair.answer, /24\s*\/\s*7|\bemergenc(?:y|ies)\b/i)
		}
		assert.match(page.content, /Santa Cruz County/)
		assert.match(page.content, /do not pump septic tanks/i)
		assert.match(page.content, /Quotes are free/)
		assert.match(page.content, /1087260/)
	}
})
