import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import {
	faqMarkdownForPage,
	faqSectionBody,
	normalizeConversion,
} from "../../lib/content-conversion"
import {
	articleJsonLd,
	clampDescription,
	extractFaqPairs,
	faqPageJsonLd,
	META_DESCRIPTION_MAX,
	serviceJsonLd,
} from "../../lib/seo"
import { siteConfig } from "../../lib/site"
import { jsonLdBusinessFactIssues } from "./business-facts"

const postsDir = path.join("content", "posts")
const postFiles = fs
	.readdirSync(postsDir)
	.filter((name) => name.endsWith(".md"))

const newPostSlugs = [
	"santa-cruz-septic-inspection-at-sale",
	"slab-leak-signs-santa-cruz-homes",
	"how-to-prepare-for-a-re-pipe-santa-cruz",
	"backflow-testing-santa-cruz-county-homes",
	"sewer-camera-inspection-santa-cruz-homes",
	"adding-adu-bedroom-septic-santa-cruz",
	"septic-tank-destruction-sewer-connection-santa-cruz",
	"tankless-water-heater-santa-cruz-homes",
	"perc-test-site-evaluation-santa-cruz-septic",
	"enhanced-septic-operating-permit-santa-cruz",
	"water-service-line-repair-santa-cruz",
	"new-year-plumbing-reset-santa-cruz-homes",
	"saturated-drainfield-rainy-season-santa-cruz",
	"winter-plumbing-checklist-santa-cruz-homes",
	"water-pressure-problems-santa-cruz-homes",
	"failed-septic-engineered-replacement-santa-cruz",
	"santa-cruz-mountains-septic-replacement",
	"santa-cruz-sewer-lateral-inspection-at-sale",
	"septic-expansion-area-santa-cruz",
	"sewer-cleanout-santa-cruz-homes",
	"santa-cruz-nitrate-concern-areas-septic",
	"santa-cruz-county-septic-records-lookup",
	"how-a-p-trap-can-fail-even-when-your-sink-drains",
	"how-to-prepare-for-a-quote-visit-santa-cruz",
	"septic-installation-day-santa-cruz",
	"sump-pump-discharge-santa-cruz-drainfield",
	"why-does-my-sink-smell-like-sewer",
	"frozen-pipes-why-they-burst-where-theres-no-ice",
	"pex-pinhole-leaks-why-a-second-leak-shows-up",
	"how-a-pressure-reducing-valve-works",
	"how-a-hose-bibb-vacuum-breaker-works",
	"low-water-pressure-vs-low-flow-gauge-and-bucket",
	"san-lorenzo-valley-redwood-roots-septic-sewer",
	"atmospheric-river-drainfield-saturation-santa-cruz",
	"capitola-aptos-salt-air-tankless-plumbing",
	"watsonville-pajaro-valley-clay-sewer-lines",
]

test("faqSectionBody reads FAQ and Frequently asked questions headings", () => {
	assert.equal(
		faqSectionBody(
			"## FAQ\n\n### Is this a question?\n\nYes, this answer is long enough.",
		),
		"### Is this a question?\n\nYes, this answer is long enough.",
	)
	assert.equal(
		faqSectionBody(
			"## Frequently asked questions\n\n### Second question here?\n\nAnother answer that clears the length check.",
		),
		"### Second question here?\n\nAnother answer that clears the length check.",
	)
	assert.equal(faqSectionBody("## Sources\n\nNo FAQ here."), undefined)
})

test("blog posts with an FAQ heading emit extractable question pairs", () => {
	const missing: string[] = []
	const thin: string[] = []
	for (const file of postFiles) {
		const { content } = matter(
			fs.readFileSync(path.join(postsDir, file), "utf8"),
		)
		const body = faqSectionBody(content)
		if (!body) {
			missing.push(file)
			continue
		}
		const pairs = extractFaqPairs(body)
		if (pairs.length < 2) thin.push(`${file} (${pairs.length})`)
		for (const pair of pairs) {
			assert.ok(pair.question.endsWith("?"), `${file}: ${pair.question}`)
		}
	}
	assert.deepEqual(missing, [], "posts missing a FAQ heading")
	assert.deepEqual(
		thin,
		[],
		"FAQ sections with fewer than 2 extractable questions",
	)
})

test("new homeowner guides have FAQPage-ready questions and article dates", () => {
	for (const slug of newPostSlugs) {
		const file = path.join(postsDir, `${slug}.md`)
		assert.ok(fs.existsSync(file), file)
		const { data, content } = matter(fs.readFileSync(file, "utf8"))
		const body = faqSectionBody(content)
		assert.ok(body, `${slug} missing FAQ section`)
		const pairs = extractFaqPairs(body!)
		assert.ok(pairs.length >= 3, `${slug} expected at least 3 FAQ pairs`)
		const article = articleJsonLd({
			slug,
			title: String(data.title),
			description: String(data.description),
			date: String(data.date),
			updated: data.updated ? String(data.updated) : String(data.date),
			content,
			conversion: normalizeConversion(null, {
				slug,
				title: String(data.title),
				description: String(data.description),
			}),
		})
		assert.equal(article.author["@id"], `${siteConfig.url}/#business`)
		assert.equal(article.dateModified, String(data.updated ?? data.date))
		assert.deepEqual(
			jsonLdBusinessFactIssues(faqPageJsonLd(pairs)),
			[],
			`${slug} FAQ JSON-LD`,
		)
		assert.doesNotMatch(
			body!,
			/contact#quote|Get a Free Quote/,
			`${slug}: FAQ answers must use Call plus email, not the contact form`,
		)
		const quote = pairs.find((pair) =>
			/how do I get a quote/i.test(pair.question),
		)
		if (quote) {
			assert.match(quote.answer, /831\.225\.4344/, `${slug} quote FAQ`)
			assert.match(quote.answer, /support@wadesinc\.io/, `${slug} quote FAQ`)
		}
	}
})

test("sale inspection post keeps FAQPage pairs and Service schema on the post URL", () => {
	const slug = "santa-cruz-septic-inspection-at-sale"
	const { data, content } = matter(
		fs.readFileSync(path.join(postsDir, `${slug}.md`), "utf8"),
	)
	const body = faqSectionBody(content)
	const pairs = extractFaqPairs(body!)
	assert.ok(
		pairs.length >= 6,
		`expected at least 6 FAQ pairs, got ${pairs.length}`,
	)
	const document = {
		slug,
		title: String(data.title),
		description: String(data.description),
		content,
		conversion: normalizeConversion(null, {
			slug,
			title: String(data.title),
			description: String(data.description),
		}),
	}
	const service = serviceJsonLd(document, {
		pathname: `/${slug}`,
		serviceType: "Septic inspection",
	})
	assert.equal(service.url, `${siteConfig.url}/${slug}`)
	assert.equal(service["@id"], `${siteConfig.url}/${slug}#service`)
	assert.equal(service.serviceType, "Septic inspection")
	assert.deepEqual(jsonLdBusinessFactIssues(service), [])
	assert.deepEqual(jsonLdBusinessFactIssues(faqPageJsonLd(pairs)), [])
})

function frontmatterDay(value: unknown) {
	if (!value) return undefined
	if (value instanceof Date) return value.toISOString().slice(0, 10)
	return String(value).slice(0, 10)
}

test("every post BlogPosting dateModified matches the refresh day", () => {
	for (const file of postFiles) {
		const slug = file.replace(/\.md$/, "")
		const { data, content } = matter(
			fs.readFileSync(path.join(postsDir, file), "utf8"),
		)
		if (data.noindex) continue
		const updated = frontmatterDay(data.updated ?? data.date)
		assert.ok(updated, `${file}: missing updated or date`)
		const article = articleJsonLd({
			slug,
			title: String(data.title),
			description: String(data.description),
			date: frontmatterDay(data.date),
			updated,
			content,
			conversion: normalizeConversion(null, {
				slug,
				title: String(data.title),
				description: String(data.description),
			}),
		})
		assert.equal(article.dateModified, updated, file)
		assert.equal(article["@id"], `${siteConfig.url}/${slug}#article`, file)
	}
})

test("about-us FAQPage markdown includes the visible commercial questions", () => {
	const raw = fs.readFileSync("content/pages/about-us.md", "utf8")
	const { content } = matter(raw)
	const body = faqMarkdownForPage(content, "about-us")
	assert.ok(body)
	const pairs = extractFaqPairs(body)
	assert.ok(
		pairs.some((pair) => /commercial work/i.test(pair.question)),
		pairs.map((pair) => pair.question).join(" | "),
	)
})

const bestGuidePages = [
	"content/pages/compare/conventional-vs-engineered-septic.md",
	"content/pages/compare/septic-repair-vs-replacement.md",
	"content/pages/compare/hydro-jetting-vs-snaking.md",
	"content/pages/compare/repair-vs-replace-water-heater.md",
	"content/pages/compare/tank-vs-tankless-water-heater.md",
	"content/pages/compare/heat-pump-vs-gas-tankless-water-heater.md",
	"content/pages/compare/copper-vs-pex-repiping.md",
	"content/pages/compare/trenchless-vs-open-trench-sewer-replacement.md",
	"content/pages/maintenance-guide.md",
	"content/pages/septic-solutions.md",
] as const

test("Best guides pages have FAQPage-ready pairs, Sources, and complete meta", () => {
	const seen = new Set<string>()
	for (const file of bestGuidePages) {
		const raw = fs.readFileSync(file, "utf8")
		const { data, content } = matter(raw)
		const slug = file.replace(/^content\/pages\//, "").replace(/\.md$/, "")
		const body = faqMarkdownForPage(content, slug)
		assert.ok(body, `${file}: missing FAQ heading`)
		const pairs = extractFaqPairs(body)
		assert.ok(
			pairs.length >= 4 && pairs.length <= 8,
			`${file}: expected 4 to 8 FAQs, got ${pairs.length}`,
		)
		for (const pair of pairs) {
			assert.ok(pair.question.endsWith("?"), `${file}: ${pair.question}`)
			assert.ok(
				pair.answer.length > 20,
				`${file}: thin answer ${pair.question}`,
			)
		}
		assert.match(content, /^## Sources\s*$/m, `${file}: missing ## Sources`)
		const sourceLines = content.match(/^- .+\(https?:\/\/.+\)$/gm) ?? []
		assert.ok(
			sourceLines.length >= 4,
			`${file}: expected at least 4 Sources, got ${sourceLines.length}`,
		)
		const description = String(data.description ?? "")
			.replace(/\s+/g, " ")
			.trim()
		assert.ok(description, `${file}: missing description`)
		assert.ok(
			description.length <= META_DESCRIPTION_MAX,
			`${file}: description is ${description.length} characters`,
		)
		assert.equal(
			description.endsWith("…") || description.endsWith("..."),
			false,
			`${file}: description must not end with an ellipsis`,
		)
		assert.equal(
			clampDescription(description, META_DESCRIPTION_MAX),
			description,
			`${file}: description was clamped`,
		)
		const key = description.toLowerCase()
		assert.equal(seen.has(key), false, `${file}: duplicate description`)
		seen.add(key)
		if (/septic tank/i.test(content)) {
			assert.match(
				content,
				/Wade's does not pump tanks/i,
				`${file}: must say Wade's does not pump tanks`,
			)
		}
		assert.doesNotMatch(
			content,
			/Satisfaction guaranteed|Since 2005|Fast response/,
		)
		assert.doesNotMatch(content, /\b24\/7\b|after-hours|emergency service/i)
		assert.doesNotMatch(
			content,
			/unusually green patches|lush grass/i,
			`${file}: do not list unsourced lush-grass as a septic symptom`,
		)
		assert.doesNotMatch(
			content,
			/Wet ground over the field is/,
			`${file}: do not equate wet ground with field repair`,
		)
	}
})

test("septic warning copy does not use unsourced lush-grass wording", () => {
	const files = [
		"content/services/septic-system-installation.md",
		"content/services/sewer-camera-inspection.md",
		"content/posts/septic-system-seasonal-maintenance-santa-cruz.md",
	]
	for (const file of files) {
		const raw = fs.readFileSync(file, "utf8")
		assert.doesNotMatch(
			raw,
			/unusually green patches|lush grass/i,
			`${file}: do not list unsourced lush-grass as a septic symptom`,
		)
	}
	const zayante = fs.readFileSync(
		"content/pages/service-area/zayante-ca-plumbing-septic-services.md",
		"utf8",
	)
	assert.match(
		zayante,
		/green patch or a sinkhole/,
		"leave Zayante water-line leak wording alone",
	)
})
