import assert from "node:assert/strict"
import test from "node:test"

import {
	extractContentConversion,
	normalizeConversion,
} from "../../lib/content-conversion"
import {
	bannedPublicPhrases,
	businessFactIssues,
	confirmedHours,
	confirmedPricing,
	jsonLdBusinessFactIssues,
} from "./business-facts"
import { sourceBusinessFactIssues } from "./business-facts-source"

test("confirmed hours and flat-rate copy pass", () => {
	assert.deepEqual(businessFactIssues("- **Saturday and Sunday:** Closed"), [])
	assert.deepEqual(
		businessFactIssues(`${confirmedHours}\n${confirmedPricing}`),
		[],
	)
	assert.deepEqual(businessFactIssues("Family owned in Santa Cruz County"), [])
	assert.deepEqual(
		businessFactIssues(
			"Google Business Profile: https://www.google.com/maps?cid=7910009961732981689\nGoogle reviews: https://g.page/r/CblD5bImAMZtEAE/review",
		),
		[],
	)
	assert.deepEqual(businessFactIssues('className="lg:w-3/5 aspect-4/5"'), [])
})

for (const text of [
	"$6",
	"$1,000 to $2,000",
	"150 dollars",
	"Price range varies",
	"Emergency repairs",
	"We do not offer 24/7",
	"After-hours dispatch",
	"Urgent repairs",
	"4.9 local rating",
	"5-star reviews",
	"Family owned since 2005",
	"Family owned since 2021",
	"Est. 2019",
	"Satisfaction guaranteed",
	"100% satisfaction guarantee",
	"Need Help Now?",
	"Act Now for Efficient Smoke Tests",
	"same-day service",
	"same-day repairs",
	"transparent pricing",
	"competitive rates",
	"customer satisfaction",
	"certified professionals",
	"our certified team",
	"certified technicians",
	"licensed and certified",
	"decades of experience",
	"A master plumber explains vents",
	"Master plumbers with 20+ years experience",
	"20+ years of experience",
	"years in business",
	"arrive on time",
	"prompt service",
	"our professional team will arrive promptly",
	"get you booked quickly",
	"our team will design a system tailored to your property",
	"0% interest plans",
	"Fast response",
	"Phone calls are prioritized for fastest response",
	"quick response times",
	"500 Google reviews",
	"4.8/5 stars",
	"rated 5 stars",
	"24 hour plumber",
	"24-hour service",
	"Licensed in California & Georgia",
	"Monday to Friday, 8 AM to 6 PM",
	"Saturday, 9 AM to 3 PM",
	"Saturday 9 AM to 5 PM. Sunday closed",
	"Monday to Friday, 8 to 6",
	"Office hours Monday to Friday, 08:00 to 18:00",
]) {
	test(`rejects conflicting copy: ${text}`, () => {
		assert.ok(businessFactIssues(text).length > 0)
	})
}

for (const text of [
	"[septic pumping](/service-offerings/septic-tank-cleaning-and-pumping/)",
	"See /santa-cruz/septic-pumping for details",
	"## Essential Septic Pumping in Santa Cruz County",
	"Contact us for expert septic pumping services.",
	"Tank pumping coordination, filter service, and maintenance",
	"We plan truck access for every pump truck visit.",
	"- **Tank pumping and cleaning** with clear notes",
	"- Routine pumping sized to household use",
	"- Septic pumping with sludge-level notes",
	"We've pumped tanks at the end of one-lane drives.",
	"Our experts at Wade's will inspect your tank, pump it if necessary.",
	"Call today to schedule your septic pumping.",
]) {
	test(`rejects septic pumping offer: ${text}`, () => {
		assert.ok(businessFactIssues(text).includes("septic pumping offer"))
	})
}

for (const text of [
	"Most tanks need pumping every 3 to 5 years.",
	"Failing to pump your tank can cause overflows.",
	"A tank that hasn't been pumped in fifteen years can fail quietly.",
	"Sump pump installation keeps crawl spaces dry.",
	"Low pressure might be a failing well pump uphill.",
	"Our crews install tanks, treatment units, pumps, controls, and dispersal components.",
	"Effluent pumps and pump chambers dose the field.",
	"image: /images/services/septic-pumping-illustration.webp",
	"Not offered: septic tank pumping",
	"- **Regular Pumping of the Tank:** sludge accumulates in every system.",
	"We do not publish star ratings or review counts on this site.",
	"Call them at least 24 hours before work starts.",
	"look for a model rated 1.2 or lower",
]) {
	test(`allows educational or equipment pump copy: ${text}`, () => {
		assert.ok(!businessFactIssues(text).includes("septic pumping offer"))
	})
}

test("speed and design guards skip educational wording", () => {
	assert.deepEqual(
		businessFactIssues(
			"On a septic system, fix it quickly, because that extra water goes to the drain field.",
		),
		[],
	)
	assert.deepEqual(
		businessFactIssues(
			"Your engineer will design a system the county can permit. Wade's installs to that plan.",
		),
		[],
	)
	assert.deepEqual(
		businessFactIssues(
			"Minimum 2 years of experience in residential/commercial plumbing",
		),
		[],
	)
})

test("flags Wade's claiming to design the septic system", () => {
	assert.ok(
		businessFactIssues(
			"our team will design a system tailored to your property's needs",
		).includes("unverified design claim"),
	)
})

for (const text of [
	"Licensed Contractor: C-42 license for California",
	"**Contractor License:** C-42 (Sanitation System)",
	"We are licensed under the C-42 classification in California.",
	"Our team holds a C-42 license for California.",
	"(C-42 license for CA / state license for GA)",
]) {
	test(`rejects incomplete license claim: ${text}`, () => {
		assert.ok(businessFactIssues(text).includes("incomplete license claim"))
	})
}

for (const text of [
	"Licensed Contractor: California CSLB #1087260 (C-36 Plumbing, C-42 Sanitation System)",
	"We hold California contractor license CSLB #1087260 (C-36 Plumbing, C-42 Sanitation System).",
	"Septic work in California falls under the C-42 Sanitation System license classification.",
]) {
	test(`allows complete or educational license copy: ${text}`, () => {
		assert.ok(!businessFactIssues(text).includes("incomplete license claim"))
	})
}

test("external source URLs are not treated as copy", () => {
	assert.deepEqual(
		businessFactIssues(
			"- American Red Cross, [Frozen Pipes](https://www.redcross.org/get-help/how-to-prepare-for-emergencies/frozen-pipes.html)",
		),
		[],
	)
	assert.ok(
		businessFactIssues("[Emergency repairs](https://example.com)").length > 0,
	)
})

test("conversion fallback never generates a customer testimonial", () => {
	const conversion = normalizeConversion(null, {
		title: "Drain cleaning",
		description: "Drain cleaning in Santa Cruz County.",
	})
	assert.deepEqual(conversion.testimonials, [])
})

for (const source of [
	"const c = <p>$<strong>150</strong></p>",
	"const c = <p>Monday to Friday <strong>8 AM to 6 PM</strong></p>",
	'const c = "safe".replace("safe", "Emergency repairs")',
	'const c = { priceRange: "$$" }',
	'const c = { foundingDate: "2005" }',
	"const c = { review: [] }",
]) {
	test(`source guard rejects conflicting public copy: ${source}`, () => {
		assert.ok(sourceBusinessFactIssues(source, "fixture.tsx").length > 0)
	})
}

test("regex capture replacements and comments are not prices or copy", () => {
	assert.deepEqual(
		sourceBusinessFactIssues(
			'const c = "test".replace(/(test)/g, "$1"); // emergency is banned',
			"fixture.tsx",
		),
		[],
	)
})

test("JSON-LD walker rejects ratings, reviews, and banned phrases", () => {
	assert.ok(
		jsonLdBusinessFactIssues({
			"@type": "LocalBusiness",
			aggregateRating: { "@type": "AggregateRating", ratingValue: "5" },
		}).length > 0,
	)
	assert.ok(
		jsonLdBusinessFactIssues({
			"@type": "Review",
			reviewBody: "Great work",
		}).some((issue) => issue.includes("banned schema type")),
	)
	assert.ok(
		jsonLdBusinessFactIssues({
			description: "Satisfaction guaranteed",
		}).some((issue) => issue.includes("banned phrase")),
	)
	for (const phrase of bannedPublicPhrases)
		assert.ok(businessFactIssues(phrase).length > 0, phrase)
})

test("a scheduling CTA is extracted without requiring a rating or testimonial", () => {
	const result = extractContentConversion(
		"Intro.\n\n## Schedule service\n\nCall during business hours to discuss your plumbing project.\n\n[Call us](tel:+18312254344) [Request service](/contact)\n",
		{
			title: "Drain cleaning",
			description: "Drain cleaning in Santa Cruz County.",
		},
	)
	assert.equal(result.content.trim(), "Intro.")
	assert.deepEqual(result.conversion.testimonials, [])
})

test("stripping Get a Free Quote does not leave Quotes are free colon", () => {
	const result = extractContentConversion(
		"Intro.\n\n## Schedule Service in Santa Cruz\n\nWade's Plumbing & Septic serves Santa Cruz and neighboring communities. For issues, call [831.225.4344](tel:+18312254344). Quotes are free: [Get a Free Quote](/contact#quote).\n",
		{
			description: "Santa Cruz plumbing and septic.",
			slug: "service-area/santa-cruz-ca-plumbing-septic-services",
			title: "Santa Cruz, CA Plumbing & Septic Services",
		},
	)
	assert.doesNotMatch(result.conversion.description, /Quotes are free:/)
	assert.match(result.conversion.description, /Quotes are free\./)
})
