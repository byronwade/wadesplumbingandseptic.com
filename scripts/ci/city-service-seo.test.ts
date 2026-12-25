import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

import { cityServiceRefresh } from "../../lib/city-service-refresh"
import { cityServicePages, getCityLocation } from "../../lib/city-service-pages"
import { isSepticWork } from "../../lib/answer-first"
import {
	businessId,
	speakableSpecificationJsonLd,
	websiteId,
} from "../../lib/seo"
import { siteConfig } from "../../lib/site"
import { businessFactIssues } from "./business-facts"
import { jsonLdRequiredFieldIssues, jsonLdTypeIssues } from "./json-ld-validate"

const pageSource = fs.readFileSync(
	"app/(site)/service-area/[city]/[service]/page.tsx",
	"utf8",
)

const bannedCopy =
	/Satisfaction guaranteed|Since 2005|Fast response|24\s*\/\s*7|\bemergenc(?:y|ies)\b/i

function pageCopy(page: (typeof cityServicePages)[number]) {
	return [
		page.localAngle,
		page.localDetail ?? "",
		page.localHeading ?? "",
		page.permitNote ?? "",
		page.metaDescription ?? "",
		...(page.commonIssues ?? []),
		...(page.faq ?? []).flatMap((item) => [item.question, item.answer]),
		...(page.relatedGuides ?? []).map((guide) => guide.title),
	].join("\n")
}

test("all 25 city × service pages have city-specific FAQ, meta, sources, localDetail, and related guides", () => {
	assert.equal(cityServicePages.length, 25)
	assert.equal(Object.keys(cityServiceRefresh).length, 25)

	for (const page of cityServicePages) {
		const key = `${page.citySlug}/${page.serviceSlug}`
		const location = getCityLocation(page.citySlug)
		assert.ok(location, `${key}: unknown city`)
		const refresh = cityServiceRefresh[key]
		assert.ok(refresh, `${key}: missing from cityServiceRefresh`)

		const faq = page.faq ?? []
		assert.ok(
			faq.length >= 3,
			`${key}: expected at least 3 authored FAQs, got ${faq.length}`,
		)
		assert.ok(
			(refresh.faq?.length ?? 0) >= 3,
			`${key}: cityServiceRefresh faq must have at least 3 items`,
		)
		assert.ok(page.metaDescription?.trim(), `${key}: missing metaDescription`)
		assert.ok((page.sources?.length ?? 0) > 0, `${key}: missing sources`)
		assert.ok(page.localDetail?.trim(), `${key}: missing localDetail`)
		assert.ok(
			(page.relatedGuides?.length ?? 0) > 0,
			`${key}: missing relatedGuides`,
		)

		const town = location.name
		const faqText = faq
			.map((item) => `${item.question} ${item.answer}`)
			.join("\n")
		assert.ok(
			faqText.includes(town),
			`${key}: authored FAQ set never names ${town}`,
		)
		for (const item of faq) {
			assert.ok(item.question.trim().endsWith("?"), `${key}: ${item.question}`)
			assert.ok(item.question.trim().length > 12, `${key}: thin question`)
			assert.ok(item.answer.trim().length > 40, `${key}: thin answer`)
		}
	}
})

test("city × service FAQ and copy keep Wade's accuracy rules", () => {
	for (const page of cityServicePages) {
		const key = `${page.citySlug}/${page.serviceSlug}`
		const copy = pageCopy(page)
		assert.doesNotMatch(copy, bannedCopy, key)
		assert.equal(
			businessFactIssues(copy).length,
			0,
			`${key}: ${businessFactIssues(copy).join("; ")}`,
		)

		const faqText = (page.faq ?? [])
			.map((item) => `${item.question} ${item.answer}`)
			.join("\n")
		assert.doesNotMatch(faqText, bannedCopy, `${key}: FAQ`)
		if (isSepticWork(page.serviceTitle)) {
			assert.match(
				faqText,
				/does not pump|do not pump/i,
				`${key}: septic FAQ set must say Wade's does not pump`,
			)
		}
	}
})

test("city × service page emits a WebPage node linked to #service and #business", () => {
	assert.match(pageSource, /CompactBusinessFacts/)
	assert.match(pageSource, /border-border bg-card scene-reveal border-b/)
	assert.match(pageSource, /"@type": "WebPage"/)
	assert.match(pageSource, /#webpage/)
	assert.match(pageSource, /mainEntity: \{ "@id": `\$\{pageUrl\}#service` \}/)
	assert.match(
		pageSource,
		/about: \{ "@id": `\$\{absoluteUrl\(location\.href\)\}#area` \}/,
	)
	assert.match(pageSource, /publisher: \{ "@id": businessId \}/)
	assert.match(pageSource, /speakable: speakableSpecificationJsonLd\(\)/)
	assert.match(pageSource, /isPartOf: \{ "@id": websiteId \}/)
	assert.match(pageSource, /primaryImageOfPage/)
	assert.match(
		pageSource,
		/getDocument\("services", service\)/,
		"generateMetadata must resolve the service document for the OG image",
	)
	assert.match(pageSource, /getServiceImage\(/)
	assert.doesNotMatch(
		pageSource,
		/image: "\/images\/locations\/santa-cruz-plumber\.webp"/,
	)

	const pathname = "/service-area/felton/septic-tank-maintenance-and-care"
	const pageUrl = `${siteConfig.url}${pathname}`
	const webPage = {
		"@context": "https://schema.org",
		"@type": "WebPage",
		"@id": `${pageUrl}#webpage`,
		url: pageUrl,
		name: "Septic Inspection and Filter Care in Felton",
		description:
			"Septic inspection and filter care for Felton hillside and river-flat homes. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		isPartOf: { "@id": websiteId },
		about: {
			"@id": `${siteConfig.url}/service-area/felton-ca-plumbing-septic-services#area`,
		},
		mainEntity: { "@id": `${pageUrl}#service` },
		publisher: { "@id": businessId },
		speakable: speakableSpecificationJsonLd(),
		primaryImageOfPage: {
			"@type": "ImageObject",
			url: `${siteConfig.url}/images/work/new-construction-rough-in.webp`,
		},
	}

	assert.deepEqual(jsonLdTypeIssues(webPage), [])
	assert.deepEqual(jsonLdRequiredFieldIssues(webPage), [])
	assert.equal(
		webPage.about["@id"],
		`${siteConfig.url}/service-area/felton-ca-plumbing-septic-services#area`,
	)
	assert.equal(webPage.publisher["@id"], businessId)
	assert.equal(webPage.speakable["@type"], "SpeakableSpecification")
	assert.equal(webPage.isPartOf["@id"], `${siteConfig.url}/#website`)
	assert.equal(webPage.mainEntity["@id"], `${pageUrl}#service`)
})
