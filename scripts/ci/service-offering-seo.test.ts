import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import { normalizeConversion } from "../../lib/content-conversion"
import type { ContentDocument } from "../../lib/content"
import {
	postCategoryAliases,
	postCategoryArchiveDescription,
	postCategoryArchiveTitle,
	postCategoryDescriptions,
	postCategoryTitles,
} from "../../lib/post-categories"
import {
	META_DESCRIPTION_MAX,
	TITLE_MAX,
	TITLE_SUFFIX,
	absoluteUrl,
	businessId,
	collectionPageJsonLd,
	documentTitle,
	serviceJsonLd,
	websiteId,
} from "../../lib/seo"
import { getServiceImage } from "../../lib/service-images"
import {
	serviceOfferingPathname,
	serviceOfferingWebPageJsonLd,
} from "../../lib/service-page-schema"
import { siteConfig } from "../../lib/site"
import { businessFactIssues } from "./business-facts"
import {
	collectJsonLdNodes,
	jsonLdBrokenSamePageIdIssues,
	jsonLdRequiredFieldIssues,
	jsonLdTypeIssues,
} from "./json-ld-validate"

const bannedCopy =
	/Satisfaction guaranteed|Since 2005|Fast response|24\s*\/\s*7|\bemergenc(?:y|ies)\b/i

const landingSource = fs.readFileSync(
	"components/service-landing-page.tsx",
	"utf8",
)
const categorySource = fs.readFileSync(
	"app/(site)/category/[slug]/page.tsx",
	"utf8",
)

function renderedTitle(title: string) {
	const meta = documentTitle(title)
	if (typeof meta === "string") return `${meta}${TITLE_SUFFIX}`
	if (meta && typeof meta === "object" && "absolute" in meta)
		return String(meta.absolute)
	return title
}

function loadServiceDocuments(): ContentDocument[] {
	const dir = path.join("content", "services")
	return fs
		.readdirSync(dir)
		.filter((file) => file.endsWith(".md"))
		.map((file) => {
			const slug = file.replace(/\.md$/, "")
			const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"))
			const title = String(data.title ?? "").trim()
			const description = String(data.description ?? "")
				.replace(/\s+/g, " ")
				.trim()
			return {
				slug,
				title,
				description,
				category: typeof data.category === "string" ? data.category : undefined,
				image: typeof data.image === "string" ? data.image : undefined,
				content: "",
				conversion: normalizeConversion(null, { slug, title, description }),
			}
		})
}

test("service offering pages emit a WebPage node linked to #service and #business", () => {
	assert.match(landingSource, /serviceOfferingWebPageJsonLd/)
	assert.match(landingSource, /serviceJsonLd\(service\)/)
	assert.doesNotMatch(
		landingSource,
		/Practical \$\{data\.label\.toLowerCase\(\)\}/,
	)

	const services = loadServiceDocuments()
	assert.equal(services.length, 50)

	for (const service of services) {
		const webPage = serviceOfferingWebPageJsonLd(service)
		const url = absoluteUrl(serviceOfferingPathname(service.slug))
		const image = getServiceImage(service.category, service.image)

		assert.equal(webPage["@type"], "WebPage", service.slug)
		assert.equal(webPage["@id"], `${url}#webpage`, service.slug)
		assert.equal(webPage.url, url, service.slug)
		assert.equal(webPage.name, service.title, service.slug)
		assert.equal(webPage.description, service.description, service.slug)
		assert.deepEqual(webPage.isPartOf, { "@id": websiteId }, service.slug)
		assert.deepEqual(webPage.about, { "@id": businessId }, service.slug)
		assert.deepEqual(
			webPage.mainEntity,
			{ "@id": `${url}#service` },
			service.slug,
		)
		assert.deepEqual(webPage.publisher, { "@id": businessId }, service.slug)
		assert.equal(
			webPage.speakable["@type"],
			"SpeakableSpecification",
			service.slug,
		)
		assert.ok(webPage.speakable.cssSelector.includes("h1.speakable-headline"))
		assert.ok(webPage.speakable.cssSelector.includes(".speakable-summary"))
		assert.equal(
			webPage.about["@id"],
			`${siteConfig.url}/#business`,
			service.slug,
		)
		assert.equal(
			webPage.isPartOf["@id"],
			`${siteConfig.url}/#website`,
			service.slug,
		)
		assert.equal(
			webPage.primaryImageOfPage["@type"],
			"ImageObject",
			service.slug,
		)
		assert.equal(
			webPage.primaryImageOfPage.url,
			absoluteUrl(image),
			service.slug,
		)
		assert.match(webPage.primaryImageOfPage.url, /^https:\/\//, service.slug)
		assert.match(service.title, /Santa Cruz County/, service.slug)
		assert.match(service.description, /Santa Cruz County/, service.slug)
		assert.doesNotMatch(service.title, bannedCopy, service.slug)
		assert.doesNotMatch(service.description, bannedCopy, service.slug)
		assert.deepEqual(jsonLdTypeIssues(webPage), [], service.slug)
		assert.deepEqual(jsonLdRequiredFieldIssues(webPage), [], service.slug)
		assert.deepEqual(
			businessFactIssues(JSON.stringify(webPage)),
			[],
			service.slug,
		)

		const graph = [
			...collectJsonLdNodes(webPage),
			...collectJsonLdNodes(serviceJsonLd(service)),
		]
		assert.deepEqual(
			jsonLdBrokenSamePageIdIssues(
				graph,
				serviceOfferingPathname(service.slug),
			),
			[],
			service.slug,
		)
	}
})

test("every category archive slug has a Santa Cruz County SERP title and description", () => {
	assert.match(categorySource, /postCategoryArchiveTitle/)
	assert.match(categorySource, /postCategoryArchiveDescription/)
	assert.match(categorySource, /collectionPageJsonLd/)
	assert.doesNotMatch(
		categorySource,
		/Practical \$\{(?:data\.)?label\.toLowerCase\(\)\} from Wade's field experience/,
	)

	const slugs = Object.keys(postCategoryAliases)
	assert.ok(slugs.length >= 4)
	assert.deepEqual(Object.keys(postCategoryTitles).sort(), slugs.slice().sort())
	assert.deepEqual(
		Object.keys(postCategoryDescriptions).sort(),
		slugs.slice().sort(),
	)

	for (const slug of slugs) {
		const label = postCategoryAliases[slug]![0]!
		const title = postCategoryArchiveTitle(slug, label)
		const description = postCategoryArchiveDescription(slug, label)
		const serped = renderedTitle(title)

		assert.equal(title, postCategoryTitles[slug], slug)
		assert.equal(description, postCategoryDescriptions[slug], slug)
		assert.match(title, /Santa Cruz County/, slug)
		assert.match(description, /Santa Cruz County/, slug)
		assert.doesNotMatch(title, /Wade's Plumbing & Septic/, slug)
		assert.ok(
			serped.length <= TITLE_MAX,
			`${slug}: rendered title is ${serped.length} characters: ${serped}`,
		)
		assert.ok(
			description.length >= 120 && description.length <= META_DESCRIPTION_MAX,
			`${slug}: description is ${description.length} characters`,
		)
		assert.doesNotMatch(title, bannedCopy, slug)
		assert.doesNotMatch(description, bannedCopy, slug)
		assert.equal(
			businessFactIssues(`${title}\n${description}`).length,
			0,
			`${slug}: ${businessFactIssues(`${title}\n${description}`).join("; ")}`,
		)

		const collection = collectionPageJsonLd({
			name: title,
			description,
			pathname: `/category/${slug}`,
			items: [{ name: "Sample guide", path: "/sample-guide" }],
		})
		assert.equal(collection.name, title, slug)
		assert.equal(collection.description, description, slug)
		assert.match(collection.description, /Santa Cruz County/, slug)
		assert.deepEqual(collection.about, { "@id": businessId }, slug)
		assert.deepEqual(jsonLdTypeIssues(collection), [], slug)
		assert.deepEqual(jsonLdRequiredFieldIssues(collection), [], slug)
	}
})
