import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AnswerFirst } from "../../components/answer-first"
import {
	answerFirstPlain,
	cityServiceFaqs,
	defaultCityServiceFaqs,
	serviceWorkLabel,
} from "../../lib/answer-first"
import { cityServicePages, getCityLocation } from "../../lib/city-service-pages"
import { freeQuoteHref, weekdayHoursPhrase } from "../../lib/public-facts"
import { serviceFaqJsonLd } from "../../lib/seo"
import {
	coverageDependsOnAddress,
	serviceAreaLocations,
} from "../../lib/service-areas"
import { siteConfig } from "../../lib/site"

test("weekday hours match the confirmed office hours string", () => {
	assert.equal(weekdayHoursPhrase(), "Monday to Friday, 9:00 AM to 5:00 PM")
	assert.ok(siteConfig.hours.startsWith(weekdayHoursPhrase()))
	assert.match(siteConfig.hours, /Closed Saturday and Sunday/)
})

test("answer-first copy names the business, area, free quote and hours", () => {
	const text = answerFirstPlain({
		work: "drain cleaning",
		place: siteConfig.serviceArea,
	})
	assert.match(
		text,
		new RegExp(siteConfig.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
	)
	assert.ok(text.includes(siteConfig.serviceArea), text)
	assert.ok(text.includes("Quotes are free"), text)
	assert.ok(text.includes(siteConfig.phone), text)
	assert.ok(text.includes(siteConfig.licenses), text)
	assert.ok(text.includes("1087260"), text)
	assert.ok(text.includes(weekdayHoursPhrase()), text)
	assert.ok(text.includes("closed Saturday and Sunday"), text)
	assert.doesNotMatch(text, /Satisfaction guaranteed|Since 2005|Fast response/)
	assert.doesNotMatch(text, /24\/7|emergency/i)
	assert.equal(
		serviceWorkLabel("Drain Cleaning in Santa Cruz County"),
		"Drain Cleaning",
	)
})

test("foothill town answers require an address, not a blanket yes", () => {
	for (const city of ["los-gatos", "saratoga", "las-lomas"]) {
		const location = serviceAreaLocations.find((item) => item.slug === city)
		assert.ok(location, city)
		assert.equal(coverageDependsOnAddress(location!), true)
		const text = answerFirstPlain({
			work: "plumbing and septic service",
			place: location!.name,
			confirmAddress: true,
		})
		assert.match(text, /selected addresses/i)
		assert.match(text, /not full-town coverage/)
		assert.match(text, /property address/)
		assert.doesNotMatch(text, new RegExp(`provides .+ in ${location!.name}\\.`))
		const html = renderToStaticMarkup(
			createElement(AnswerFirst, {
				work: "plumbing and septic service",
				place: location!.name,
				confirmAddress: true,
			}),
		)
		assert.ok(html.includes("selected addresses"), html)
		assert.ok(html.includes("not full-town coverage"), html)
		const faqs = defaultCityServiceFaqs(
			"Drain Cleaning",
			location!,
			"Hillside laterals and older homes are common here.",
			["Root intrusion", "Older laterals", "Sloped lots"],
		)
		assert.match(faqs[0]!.answer, /not the whole town/)
		assert.doesNotMatch(faqs[0]!.answer, /^Yes\./)
	}

	const aptos = serviceAreaLocations.find((item) => item.slug === "aptos")
	assert.ok(aptos)
	assert.equal(coverageDependsOnAddress(aptos!), false)
	assert.match(
		answerFirstPlain({
			work: "plumbing and septic service",
			place: aptos!.name,
		}),
		/provides plumbing and septic service in Aptos\./,
	)
})

test("the visible answer-first block matches the plain sentence", () => {
	const html = renderToStaticMarkup(
		createElement(AnswerFirst, {
			work: "drain cleaning",
			place: siteConfig.serviceArea,
		}),
	)
	assert.ok(html.includes("Quick answer"), html)
	assert.ok(html.includes("Plumbing"), html)
	assert.ok(html.includes("Septic"), html)
	assert.ok(html.includes(siteConfig.phone), html)
	assert.ok(html.includes(siteConfig.phoneHref), html)
	assert.ok(html.includes(siteConfig.licenses), html)
	assert.ok(html.includes("1087260"), html)
	assert.ok(
		html.includes(`href="${siteConfig.phoneHref}"`) &&
			html.includes("min-h-11"),
		html,
	)
	assert.ok(html.includes("request a free quote"), html)
	assert.ok(html.includes(weekdayHoursPhrase()), html)
	assert.match(html, /request a free quote<\/a>\./)
	assert.match(html, /whitespace-nowrap/)
	assert.doesNotMatch(html, /<\/a>\s+\./)
})

test("the open homepage passage still names Quick answer near the top", () => {
	const html = renderToStaticMarkup(
		createElement(AnswerFirst, {
			boxed: false,
			includeSepticNote: true,
			place: siteConfig.serviceArea,
			work: "plumbing and septic service",
		}),
	)
	assert.ok(html.includes("Quick answer"), html)
	assert.ok(html.includes("answer-passage"), html)
	assert.doesNotMatch(html, /definition-callout/)
	assert.doesNotMatch(html, /quick-answer-chip/)
	assert.ok(html.includes("1087260"), html)
})

test("answer-first keeps the quote link and names email when the form is hidden", () => {
	const html = renderToStaticMarkup(
		createElement(AnswerFirst, {
			place: siteConfig.serviceArea,
			quoteEmailReady: false,
			work: "drain cleaning",
		}),
	)
	assert.ok(html.includes(freeQuoteHref), html)
	assert.ok(html.includes("request a free quote"), html)
	assert.ok(html.includes("Quotes are free"), html)
	assert.ok(html.includes(siteConfig.phoneHref), html)
	assert.ok(html.includes(siteConfig.email), html)
	assert.ok(html.includes(`mailto:${siteConfig.email}`), html)
	assert.ok(html.includes(siteConfig.licenses), html)
	assert.ok(html.includes(weekdayHoursPhrase()), html)
	assert.match(
		html,
		new RegExp(`${siteConfig.email.replace(".", "\\.")}</a>\\.`),
	)
	assert.doesNotMatch(html, /<\/a>\s+\./)
})

test("city-service FAQs name email instead of the contact form when quote email cannot send", () => {
	const location = getCityLocation("santa-cruz")
	assert.ok(location)
	const faqs = defaultCityServiceFaqs(
		"Drain Cleaning",
		location!,
		"Santa Cruz neighborhoods mix older laterals with newer ABS.",
		["Kitchen grease", "Roots in clay laterals", "Shared condo lines"],
		false,
	)
	for (const faq of faqs.slice(0, 2)) {
		assert.match(faq.answer, new RegExp(siteConfig.email))
		assert.doesNotMatch(faq.answer, /request a free quote at/)
	}
	const ready = defaultCityServiceFaqs(
		"Drain Cleaning",
		location!,
		"Santa Cruz neighborhoods mix older laterals with newer ABS.",
		["Kitchen grease", "Roots in clay laterals", "Shared condo lines"],
		true,
	)
	assert.match(ready[1]!.answer, /request a free quote at/)
	assert.doesNotMatch(ready[1]!.answer, new RegExp(siteConfig.email))
})

test("every city x service page shows at least three FAQs and FAQPage schema", () => {
	assert.ok(cityServicePages.length > 0)
	for (const page of cityServicePages) {
		const location = getCityLocation(page.citySlug)
		assert.ok(location, page.citySlug)
		const faqs = cityServiceFaqs(
			page.serviceTitle,
			location!,
			page.localAngle,
			page.commonIssues,
			page.faq,
		)
		assert.ok(
			faqs.length >= 3,
			`${page.citySlug}/${page.serviceSlug}: ${faqs.length}`,
		)
		for (const faq of faqs) {
			assert.ok(faq.question.endsWith("?"), faq.question)
			assert.ok(faq.answer.length > 20, faq.question)
		}
		const schema = serviceFaqJsonLd(faqs)
		assert.ok(
			schema,
			`${page.citySlug}/${page.serviceSlug}: expected FAQPage JSON-LD`,
		)
		assert.equal(schema!["@type"], "FAQPage")
		for (const entry of schema!.mainEntity) {
			const match = faqs.find((faq) => faq.question === entry.name)
			assert.ok(match, entry.name)
			assert.equal(entry.acceptedAnswer.text, match!.answer)
		}
	}
})
