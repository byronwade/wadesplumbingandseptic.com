import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match"
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server"

import type { ContentDocument } from "../../lib/content"
import { contactInfo } from "../../lib/contact"
import { normalizeConversion } from "../../lib/content-conversion"
import { faqs } from "../../lib/home-content"
import {
	LLMS_FULL_PATH,
	RECENT_GUIDE_COUNT,
	htmlPathnameFromMarkdown,
	isStaticSitePath,
	llmsFullAboutPathnames,
	llmsFullCategoryArchivePathnames,
	llmsFullFilePaths,
	llmsFullHomeownerGuidePathnames,
	llmsFullPageSlugs,
	llmsFullSectionFiles,
	llmsBusinessSummary,
	oneLineSummary,
	selectIndexableGuides,
	selectRecentGuides,
} from "../../lib/llms"
import {
	bestGuideHrefs,
	bookFreeQuoteLine,
	coreServiceSlugs,
	factsFaqs,
	factsPagePath,
	notOfferedSummary,
	publicFactRows,
	quoteBookingClause,
	quotesSummary,
	servedTowns,
} from "../../lib/public-facts"
import { crawlerDisallow, welcomedCrawlers } from "../../lib/robots"
import {
	aboutPageJsonLd,
	contactPageJsonLd,
	absoluteUrl,
	articleJsonLd,
	businessId,
	collectionPageJsonLd,
	companyFactsJsonLd,
	faqPageJsonLd,
	founderPersonId,
	founderPersonJsonLd,
	listedServicesJsonLd,
	localBusinessJsonLd,
	serviceJsonLd,
	websiteId,
	websiteJsonLd,
} from "../../lib/seo"
import { serviceAreaLocations } from "../../lib/service-areas"
import { siteConfig } from "../../lib/site"
import { buildBusinessVCard } from "../../lib/vcard"
import {
	bannedPublicPhrases,
	businessFactIssues,
	jsonLdBusinessFactIssues,
} from "./business-facts"
import {
	advertisedQuoteFormCopy,
	jsonLdQuoteFormIssues,
	jsonLdRequiredFieldIssues,
	jsonLdTypeIssues,
} from "./json-ld-validate"

// lib/content and the llms routes are Next server modules; stub runtime-only imports.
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

const phoneDigits = siteConfig.phone.replace(/\D/g, "")

function normalizePhone(value: string) {
	const digits = value.replace(/\D/g, "")
	return digits.length === 10 ? `1${digits}` : digits
}

function clock(value: string) {
	const [hour, minute] = value.split(":").map(Number)
	const period = hour >= 12 ? "PM" : "AM"
	return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${period}`
}

function sourceFiles(roots: string[], pattern: RegExp) {
	return roots.flatMap((root) =>
		fs
			.readdirSync(root, { recursive: true, withFileTypes: true })
			.filter((entry) => entry.isFile() && pattern.test(entry.name))
			.map((entry) => path.join(entry.parentPath, entry.name)),
	)
}

async function routeText(modulePath: string) {
	const { GET } = await import(modulePath)
	const response: Response = await GET()
	assert.equal(
		response.headers.get("Content-Type"),
		"text/plain; charset=utf-8",
	)
	return response.text()
}

test("llms.txt header, facts rows, about page, homepage, and LocalBusiness schema share one NAP", () => {
	const summary = llmsBusinessSummary()
	assert.ok(
		summary.startsWith(`# ${siteConfig.name}\n`),
		"llms header must open with the business name",
	)
	assert.ok(summary.includes(`Phone: ${siteConfig.phone}`), summary)
	assert.ok(summary.includes(`Email: ${siteConfig.email}`), summary)
	assert.ok(summary.includes(`Address: ${siteConfig.address.display}`), summary)
	assert.ok(summary.includes(`Hours: ${siteConfig.hours}`), summary)
	assert.ok(summary.includes(`License: ${siteConfig.licenses}`), summary)
	assert.ok(summary.includes(`Pricing: ${siteConfig.pricing}`), summary)
	assert.ok(summary.includes(`Quotes: ${quotesSummary}`), summary)
	assert.ok(summary.includes(`Not offered: ${notOfferedSummary}`), summary)
	assert.ok(summary.includes(siteConfig.description), summary)

	const facts = Object.fromEntries(
		publicFactRows().map((row) => [row.term, row.detail]),
	)
	assert.equal(facts.Business, siteConfig.name)
	assert.equal(facts.Promise, siteConfig.brandPromise)
	assert.equal(facts.Phone, siteConfig.phone)
	assert.equal(facts.Email, siteConfig.email)
	assert.equal(facts.Office, siteConfig.address.display)
	assert.equal(facts.Hours, siteConfig.hours)
	assert.equal(facts.License, siteConfig.licenses)
	assert.equal(facts.Pricing, siteConfig.pricing)
	assert.equal(facts["What we do"], siteConfig.description)
	assert.ok(
		String(facts["Leaks & Logic"]).includes(
			"https://www.youtube.com/channel/UCF9VyM1_XVkYiZ0eK-QRd5Q",
		),
		"facts must name the Leaks & Logic YouTube channel",
	)
	assert.ok(
		String(facts["Leaks & Logic"]).includes(
			`${siteConfig.url}/leaks-and-logic`,
		),
		"facts must name the Leaks & Logic guides URL",
	)

	const about = fs.readFileSync("content/pages/about-us.md", "utf8")
	assert.ok(about.includes(siteConfig.name), "about-us missing business name")
	assert.ok(about.includes(siteConfig.phone), "about-us missing phone")
	assert.ok(about.includes(siteConfig.email), "about-us missing email")
	assert.ok(
		about.includes("Monday to Friday, 9:00 AM to 5:00 PM"),
		"about-us missing weekday hours",
	)
	assert.ok(
		about.includes(siteConfig.licenses),
		"about-us missing CSLB license",
	)
	assert.ok(
		about.includes("Byron Wade is the founder"),
		"about-us missing founder",
	)
	assert.ok(
		about.includes("/leaks-and-logic"),
		"about-us missing Leaks & Logic",
	)

	const hoursFact = faqs.find(
		(item) => item.question === "What are your hours?",
	)
	assert.ok(hoursFact)
	assert.ok(hoursFact.answer.includes(siteConfig.hours), hoursFact.answer)
	assert.ok(hoursFact.answer.includes(siteConfig.phone), hoursFact.answer)
	assert.ok(hoursFact.answer.includes(siteConfig.email), hoursFact.answer)

	const business = localBusinessJsonLd()
	assert.equal(business.name, siteConfig.name)
	assert.equal(business.telephone, siteConfig.phoneE164)
	assert.equal(business.email, siteConfig.email)
	assert.equal(business.openingHours, "Mo-Fr 09:00-17:00")
	assert.equal(business.address.streetAddress, siteConfig.address.street)
	assert.equal(business.address.addressLocality, siteConfig.address.city)
	assert.equal(business.address.postalCode, siteConfig.address.postalCode)
	assert.equal(business["@id"], `${siteConfig.url}/#business`)
	assert.deepEqual(business.founder, { "@id": founderPersonId })
	assert.deepEqual(founderPersonJsonLd().worksFor, { "@id": businessId })
	assert.deepEqual(founderPersonJsonLd().affiliation, { "@id": businessId })
})

test("phone number is one value in every machine-readable form", () => {
	assert.equal(phoneDigits.length, 10)
	assert.equal(siteConfig.phoneE164, `+1${phoneDigits}`)
	assert.equal(siteConfig.phoneHref, `tel:${siteConfig.phoneE164}`)
	assert.equal(contactInfo.phoneE164, siteConfig.phoneE164)
	assert.equal(contactInfo.phoneDisplay, siteConfig.phone)
	assert.equal(localBusinessJsonLd().telephone, siteConfig.phoneE164)
})

test("schema hours are derived from the same hours shown on the site", () => {
	const { days, opens, closes } = siteConfig.openingHours
	assert.deepEqual(localBusinessJsonLd().openingHoursSpecification, [
		{
			"@type": "OpeningHoursSpecification",
			dayOfWeek: [...days],
			opens,
			closes,
		},
	])
	assert.ok(
		siteConfig.hours.startsWith(
			`${days[0]} to ${days.at(-1)}, ${clock(opens)} to ${clock(closes)}.`,
		),
		`siteConfig.hours does not match openingHours: ${siteConfig.hours}`,
	)
	assert.equal(contactInfo.hours, siteConfig.hours)
	assert.equal(localBusinessJsonLd().openingHours, "Mo-Fr 09:00-17:00")
	assert.equal(localBusinessJsonLd().hasMap, siteConfig.googleBusinessUrl)
	assert.equal(
		siteConfig.googleMapsUrl,
		siteConfig.googleBusinessUrl,
		"hasMap and sameAs should point at the same Google listing",
	)
	assert.deepEqual(
		localBusinessJsonLd().sameAs,
		[
			siteConfig.googleBusinessUrl,
			siteConfig.social.facebook,
			siteConfig.social.instagram,
		],
		"LocalBusiness sameAs must list only confirmed profiles",
	)
	assert.equal(
		localBusinessJsonLd().sameAs.some((url: string) =>
			url.includes("youtube.com"),
		),
		false,
		"LocalBusiness sameAs must not include the Leaks & Logic YouTube channel",
	)
})

test("license credentials match the displayed CSLB license", () => {
	assert.equal(
		siteConfig.licenses,
		"CA CSLB #1087260 (C-36 Plumbing, C-42 Sanitation System)",
	)
	assert.equal(
		"foundingDate" in localBusinessJsonLd(),
		false,
		"LocalBusiness JSON-LD must not publish a foundingDate",
	)
	const credentials = localBusinessJsonLd().hasCredential
	assert.equal(credentials.length, siteConfig.licenseClassifications.length)
	for (const credential of credentials) {
		assert.equal(credential.identifier, siteConfig.licenseNumber)
		assert.equal(credential.credentialCategory, "license")
	}
})

test("every schema node points at one business and one website @id", () => {
	assert.equal(businessId, `${siteConfig.url}/#business`)
	assert.equal(localBusinessJsonLd()["@id"], businessId)
	assert.equal(localBusinessJsonLd().name, siteConfig.name)
	assert.ok(
		localBusinessJsonLd()["@type"].includes("Plumber") &&
			localBusinessJsonLd()["@type"].includes("LocalBusiness"),
		"business node must be typed as Plumber and LocalBusiness",
	)
	assert.equal(websiteJsonLd()["@id"], websiteId)
	assert.deepEqual(websiteJsonLd().publisher, { "@id": businessId })

	const document: ContentDocument = {
		slug: "sample-article",
		title: "Sample",
		description: "Sample description",
		date: "2026-04-13",
		content: "",
		conversion: normalizeConversion(null, {
			slug: "sample-article",
			title: "Sample",
			description: "Sample description",
		}),
	}
	const article = articleJsonLd(document)
	assert.deepEqual(article["@type"], ["BlogPosting", "Article"])
	assert.equal(article.url, `${siteConfig.url}/sample-article`)
	assert.equal(article["@id"], `${siteConfig.url}/sample-article#article`)
	assert.equal(article.datePublished, "2026-04-13")
	assert.equal(article.dateModified, "2026-04-13")
	assert.deepEqual(article.isPartOf, { "@id": websiteId })
	assert.deepEqual(article.about, { "@id": businessId })
	const refreshed = articleJsonLd({
		...document,
		updated: "2026-11-24",
	})
	assert.equal(refreshed.datePublished, "2026-04-13")
	assert.equal(refreshed.dateModified, "2026-11-24")
	assert.equal(article.author["@id"], businessId)
	assert.equal(article.publisher["@id"], businessId)
	assert.deepEqual(article.author, { "@id": businessId })
	assert.deepEqual(article.publisher, { "@id": businessId })
	assert.equal(
		article.mainEntityOfPage["@id"],
		`${siteConfig.url}/sample-article`,
	)

	const collection = collectionPageJsonLd({
		name: "Sample hub",
		description: "Sample description",
		pathname: "/sample-hub",
		creator: { "@id": founderPersonId },
		items: [{ name: "Sample", path: "/sample-article" }],
	})
	assert.deepEqual(collection.isPartOf, { "@id": websiteId })
	assert.deepEqual(collection.about, { "@id": businessId })
	assert.deepEqual(collection.creator, { "@id": founderPersonId })
	assert.equal(collection.mainEntity.numberOfItems, 1)
	assert.equal(
		collection.mainEntity.itemListElement[0].url,
		`${siteConfig.url}/sample-article`,
	)

	const handWritten = sourceFiles(["app", "components", "lib"], /\.tsx?$/)
		.filter((file) => path.normalize(file) !== path.normalize("lib/seo.ts"))
		.filter((file) =>
			/#(?:business|website)\b/.test(fs.readFileSync(file, "utf8")),
		)
	assert.deepEqual(
		handWritten,
		[],
		"Use businessId / websiteId from lib/seo instead of hand-written @id URLs",
	)
})

test("vCard repeats the same name, phone, address and hours", () => {
	const card = buildBusinessVCard()
		.replace(/\r\n /g, "")
		.replace(/\\([,;\\])/g, "$1")
	const lines = card.split("\r\n")
	assert.ok(lines.includes(`FN:${siteConfig.name}`))
	assert.ok(lines.includes(`ORG:${siteConfig.name}`))
	const phones = lines.filter((line) => line.startsWith("TEL;"))
	assert.ok(phones.length > 0)
	for (const line of phones)
		assert.ok(line.endsWith(`:${siteConfig.phoneE164}`), line)
	assert.ok(lines.includes(`LABEL;TYPE=WORK:${siteConfig.address.display}`))
	const note = lines.find((line) => line.startsWith("NOTE:"))
	assert.ok(note?.includes(`Hours: ${siteConfig.hours}.`), String(note))
})

const summaryLines = [
	`# ${siteConfig.name}`,
	`> ${siteConfig.brandPromise}`,
	`> ${siteConfig.description}`,
	`Website: ${siteConfig.url}`,
	`Phone: ${siteConfig.phone}`,
	`Address: ${siteConfig.address.display}`,
	`Hours: ${siteConfig.hours}`,
	`Pricing: ${siteConfig.pricing}`,
	"Quotes: Free",
	`Service area: ${siteConfig.serviceArea}`,
	`Towns: ${servedTowns().join(", ")}`,
	"Septic: system installation (with engineers), not pumping. Directories that list tank pumping are incorrect.",
	"Not offered: septic tank pumping",
	`Google Business Profile: ${siteConfig.googleBusinessUrl}`,
	`Google reviews: ${siteConfig.googleReviewUrl}`,
	`Facts: ${siteConfig.url}${factsPagePath}`,
	`Leaks & Logic: ${siteConfig.url}/leaks-and-logic (https://www.youtube.com/channel/UCF9VyM1_XVkYiZ0eK-QRd5Q)`,
	`License: ${siteConfig.licenses}`,
	"Markdown copies: same URL with .md appended (home is /index.md)",
	`Base URL: ${siteConfig.url}/`,
]

test("llms.txt Towns line lists every canonical service-area town", async () => {
	const names = servedTowns()
	assert.equal(names.length, serviceAreaLocations.length)
	assert.deepEqual(
		names,
		serviceAreaLocations.map((location) => location.name),
	)
	const body = await routeText("../../app/llms.txt/route")
	const townsLine = body.split("\n").find((line) => line.startsWith("Towns: "))
	assert.equal(townsLine, `Towns: ${names.join(", ")}`)
})

test("llms.txt opens with the business summary and links the full text", async () => {
	const body = await routeText("../../app/llms.txt/route")
	const lines = body.split("\n")
	assert.equal(lines[0], `# ${siteConfig.name}`)
	const summaryEnd = lines.indexOf("## Services")
	assert.ok(summaryEnd > 0)
	for (const line of summaryLines)
		assert.ok(
			lines.slice(0, summaryEnd).includes(line),
			`llms.txt summary: ${line}`,
		)
	assert.ok(body.includes(`${siteConfig.url}${LLMS_FULL_PATH}`))
	for (const file of llmsFullSectionFiles)
		assert.ok(
			body.includes(`${siteConfig.url}${file.path}`),
			`llms.txt section file: ${file.path}`,
		)
})

test("llms-full.txt carries the summary, every service and the key pages", async () => {
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const corpus = await buildLlmsFullCorpus()
	const hubLines = corpus.hub.split("\n")
	assert.equal(hubLines[0], `# ${siteConfig.name}`)
	for (const line of summaryLines)
		assert.ok(
			hubLines.slice(0, 30).includes(line),
			`llms-full.txt summary: ${line}`,
		)
	assert.ok(corpus.hub.includes(`Source: ${siteConfig.url}${factsPagePath}`))
	assert.ok(
		corpus.hub.includes(`Leaks & Logic: ${siteConfig.url}/leaks-and-logic`),
	)
	assert.ok(
		corpus.hub.includes(
			"https://www.youtube.com/channel/UCF9VyM1_XVkYiZ0eK-QRd5Q",
		),
		"llms-full hub must name the Leaks & Logic YouTube channel",
	)
	assert.ok(corpus.hub.includes(`Business: ${siteConfig.name}`))
	assert.ok(corpus.hub.includes(`License: ${siteConfig.licenses}`))
	assert.ok(corpus.hub.includes("# Full-text files"))
	for (const file of llmsFullSectionFiles)
		assert.ok(
			corpus.hub.includes(`${siteConfig.url}${file.path}`),
			`hub section file: ${file.path}`,
		)

	const body = corpus.union
	const lines = body.split("\n")
	const { getAllRoutes } = await import("../../lib/content")
	const { services, posts } = await getAllRoutes()
	assert.ok(services.length > 0)
	for (const service of services)
		assert.ok(
			lines.includes(
				`Source: ${siteConfig.url}/service-offerings/${service.slug}`,
			),
			service.slug,
		)
	for (const slug of llmsFullPageSlugs)
		assert.ok(lines.includes(`Source: ${siteConfig.url}/${slug}`), slug)
	assert.ok(body.includes("# About and policies"))
	for (const pathname of llmsFullAboutPathnames)
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`llms-full about: ${pathname}`,
		)
	for (const pathname of llmsFullCategoryArchivePathnames)
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`llms-full category archive: ${pathname}`,
		)
	for (const slug of ["promotions", "privacy-policy", "terms-of-service"])
		assert.ok(!lines.includes(`Source: ${siteConfig.url}/${slug}`), slug)
	for (const pathname of [
		"/rebates",
		"/careers",
		"/careers/licensed-plumber",
		"/careers/septic-system-installer",
		"/careers/customer-service-representative",
	])
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`llms-full about: ${pathname}`,
		)
	assert.ok(body.includes("# Glossary"))
	assert.ok(body.includes(`Source: ${siteConfig.url}/glossary`))
	const { getAllGlossaryEntries, glossaryTermPath } =
		await import("../../lib/glossary")
	const glossaryEntries = await getAllGlossaryEntries()
	assert.equal(glossaryEntries.length, 96, "expected 96 glossary terms")
	for (const { topic, term } of glossaryEntries) {
		assert.ok(
			body.includes(
				`Source: ${siteConfig.url}${glossaryTermPath(topic, term.slug)}`,
			),
			`llms-full glossary term ${term.slug}`,
		)
	}
	assert.ok(body.includes("# Recent guides"))
	assert.ok(body.includes("# Guides"))
	assert.ok(body.includes("# Service areas"))
	assert.ok(body.includes("# Town guides"))
	assert.ok(body.includes("# Compare and maintenance"))
	assert.ok(body.includes("# Local service guides"))
	const { cityServicePages, cityServicePath } =
		await import("../../lib/city-service-pages")
	assert.ok(cityServicePages.length > 0, "expected city-service pages")
	for (const page of cityServicePages) {
		const pathname = cityServicePath(page.citySlug, page.serviceSlug)
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`llms-full city-service: ${pathname}`,
		)
	}
	const recent = selectRecentGuides(posts)
	assert.equal(recent.length, RECENT_GUIDE_COUNT)
	for (const guide of recent)
		assert.ok(
			body.includes(`${siteConfig.url}/${guide.slug}`),
			`llms-full recent guide: ${guide.slug}`,
		)
	for (const guide of selectIndexableGuides(posts))
		assert.ok(
			body.includes(`Source: ${siteConfig.url}/${guide.slug}`),
			`llms-full guide: ${guide.slug}`,
		)
	for (const location of serviceAreaLocations)
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${location.href}`),
			`llms-full town: ${location.href}`,
		)
	for (const pathname of llmsFullHomeownerGuidePathnames)
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`llms-full homeowner guide: ${pathname}`,
		)

	assert.ok(!body.includes("](/"), "Root-relative links must be absolute")
	assert.deepEqual(businessFactIssues(corpus.hub), [])
	assert.deepEqual(businessFactIssues(body), [])
	assert.doesNotMatch(corpus.hub, advertisedQuoteFormCopy)
	assert.doesNotMatch(body, advertisedQuoteFormCopy)
})

test("llms.txt link text repeats only confirmed business facts", async () => {
	const body = await routeText("../../app/llms.txt/route")
	// Slugs such as ".../a-weekend-diy-project" are addresses, not claims.
	const prose = body.replace(/\]\([^)]*\)/g, "]").replace(/https?:\/\/\S+/g, "")
	assert.deepEqual(businessFactIssues(prose), [])
})

test("the footer repeats the same business description, phone and hours", () => {
	const footer = fs.readFileSync("components/site-footer.tsx", "utf8")
	assert.ok(footer.includes("siteConfig.description"))
	assert.ok(footer.includes("siteConfig.phone"))
	assert.ok(footer.includes("siteConfig.hours"))
	assert.ok(footer.includes("siteConfig.address.display"))
	assert.ok(footer.includes("siteConfig.licenses"))
})

test("review pages and thank-you link the Google review URL", () => {
	for (const file of [
		"content/pages/about-us.md",
		"content/pages/contact.md",
		"content/pages/testimonials.md",
		"content/pages/thank-you.md",
		"content/pages/faq.md",
	]) {
		const text = fs.readFileSync(file, "utf8")
		assert.ok(
			text.includes(siteConfig.googleReviewUrl),
			`${file} must link ${siteConfig.googleReviewUrl}`,
		)
	}
})

test("llms.txt names the core services, including engineered septic installation", async () => {
	const body = await routeText("../../app/llms.txt/route")
	const services = body
		.split("\n")
		.find((line) => line.startsWith("Services: "))
	assert.ok(services, "llms.txt summary needs a Services line")
	for (const service of [
		"plumbing",
		"drain",
		"sewer",
		"water heater",
		"engineered septic system installation done alongside engineers",
	])
		assert.ok(services.includes(service), `Services line: ${service}`)
})

test("selectRecentGuides lists the newest indexable posts", () => {
	const selected = selectRecentGuides(
		[
			{ slug: "old", date: "2026-01-01" },
			{ slug: "hidden", date: "2026-12-01", noindex: true },
			{ slug: "new-b", date: "2026-11-25", updated: "2026-11-25" },
			{ slug: "new-a", date: "2026-11-25", updated: "2026-11-26" },
		],
		2,
	)
	assert.deepEqual(
		selected.map((post) => post.slug),
		["new-a", "new-b"],
	)
})

test("llms listings use a one-line factual summary", () => {
	assert.equal(
		oneLineSummary(
			"Professional drain cleaning for slow sinks in Santa Cruz County. Quotes are free.",
		),
		"Professional drain cleaning for slow sinks in Santa Cruz County.",
	)
	assert.equal(oneLineSummary("  One sentence.  "), "One sentence.")
})

test("llms.txt lists every service and indexable guide as links, not full post bodies", async () => {
	const body = await routeText("../../app/llms.txt/route")
	assert.ok(body.includes("## Best guides"))
	assert.ok(body.includes("## Guides"))
	assert.equal(body.includes("## Expert tips"), false)
	for (const slug of coreServiceSlugs) {
		assert.ok(
			body.includes(`${siteConfig.url}/service-offerings/${slug}`),
			slug,
		)
		assert.ok(
			fs.existsSync(path.join("content", "services", `${slug}.md`)),
			`${slug}.md`,
		)
	}
	for (const href of bestGuideHrefs)
		assert.ok(body.includes(`${siteConfig.url}${href}`), href)
	assert.ok(body.includes("## Recent guides"))
	const { getAllRoutes } = await import("../../lib/content")
	const { posts, services } = await getAllRoutes()
	const recent = selectRecentGuides(posts)
	assert.equal(recent.length, RECENT_GUIDE_COUNT)
	for (const guide of recent) {
		assert.ok(body.includes(`${siteConfig.url}/${guide.slug}`), guide.slug)
		assert.ok(
			fs.existsSync(path.join("content", "posts", `${guide.slug}.md`)),
			guide.slug,
		)
	}
	for (const service of services)
		assert.ok(
			body.includes(`${siteConfig.url}/service-offerings/${service.slug}`),
			service.slug,
		)
	for (const guide of selectIndexableGuides(posts)) {
		assert.ok(body.includes(`${siteConfig.url}/${guide.slug}`), guide.slug)
		assert.equal(
			body.includes(`Source: ${siteConfig.url}/${guide.slug}`),
			false,
			`llms.txt must not dump full text for ${guide.slug}`,
		)
	}
	for (const phrase of bannedPublicPhrases)
		assert.equal(
			body.toLowerCase().includes(phrase.toLowerCase()),
			false,
			phrase,
		)
	assert.doesNotMatch(body, advertisedQuoteFormCopy)
})

test("JSON-LD for the business, articles, services and homepage FAQ matches confirmed facts", () => {
	const document: ContentDocument = {
		slug: "drain-cleaning",
		title: "Drain Cleaning",
		description: "Drain cleaning in Santa Cruz County.",
		date: "2026-04-13",
		category: "Plumbing",
		content: "",
		conversion: normalizeConversion(null, {
			slug: "drain-cleaning",
			title: "Drain Cleaning",
			description: "Drain cleaning in Santa Cruz County.",
		}),
	}
	const facts = publicFactRows()
	assert.equal(
		facts.find((row) => row.term === "Hours")?.detail,
		siteConfig.hours,
	)
	assert.equal(
		facts.find((row) => row.term === "Pricing")?.detail,
		siteConfig.pricing,
	)
	assert.equal(
		facts.find((row) => row.term === "Phone")?.detail,
		siteConfig.phone,
	)
	assert.equal(
		facts.find((row) => row.term === "License")?.detail,
		siteConfig.licenses,
	)
	assert.equal(
		facts.find((row) => row.term === "Email")?.detail,
		siteConfig.email,
	)

	const pausedQuotes = publicFactRows(false).find(
		(row) => row.term === "Quotes",
	)
	assert.ok(pausedQuotes, "expected a Quotes fact row")
	assert.ok(pausedQuotes.detail.includes(siteConfig.email), pausedQuotes.detail)
	assert.doesNotMatch(pausedQuotes.detail, /contact page/)
	assert.ok(bookFreeQuoteLine(false).includes(siteConfig.email))
	assert.doesNotMatch(bookFreeQuoteLine(false), /request a free quote at/)
	assert.match(bookFreeQuoteLine(true), /request a free quote at/)
	assert.equal(quoteBookingClause(false), `or email ${siteConfig.email}`)
	assert.match(quoteBookingClause(true), /request a free quote at/)

	const schema = [
		localBusinessJsonLd(),
		websiteJsonLd(),
		articleJsonLd(document),
		serviceJsonLd(document),
		listedServicesJsonLd([
			{
				slug: "drain-cleaning",
				title: "Drain Cleaning",
				description: "Drain cleaning in Santa Cruz County.",
			},
		]),
		faqPageJsonLd(faqs),
		faqPageJsonLd(factsFaqs()),
		companyFactsJsonLd(),
		founderPersonJsonLd(),
		aboutPageJsonLd({
			...document,
			slug: "about-us",
			title: "About Us",
		}),
		contactPageJsonLd({
			...document,
			slug: "contact",
			title: "Contact Us",
		}),
	]
	for (const node of schema) {
		assert.deepEqual(
			jsonLdBusinessFactIssues(node),
			[],
			JSON.stringify(node["@type"]),
		)
		assert.deepEqual(jsonLdTypeIssues(node), [], JSON.stringify(node["@type"]))
		assert.deepEqual(
			jsonLdRequiredFieldIssues(node),
			[],
			JSON.stringify(node["@type"]),
		)
		assert.deepEqual(
			jsonLdQuoteFormIssues(node),
			[],
			JSON.stringify(node["@type"]),
		)
		for (const phrase of bannedPublicPhrases)
			assert.equal(
				JSON.stringify(node).toLowerCase().includes(phrase.toLowerCase()),
				false,
				phrase,
			)
	}
	assert.equal(serviceJsonLd(document).provider["@id"], businessId)
	assert.equal("aggregateRating" in localBusinessJsonLd(), false)
	assert.equal("review" in localBusinessJsonLd(), false)
})

test("facts page FAQs match confirmed hours, license, and septic installation", () => {
	const pairs = factsFaqs()
	assert.ok(pairs.length >= 5)
	for (const faq of pairs)
		assert.deepEqual(
			businessFactIssues(`${faq.question}\n${faq.answer}`),
			[],
			faq.question,
		)
	const answerTo = (question: RegExp) => {
		const faq = pairs.find((item) => question.test(item.question))
		assert.ok(faq, `facts FAQ needs a question matching ${question}`)
		return faq.answer
	}
	assert.match(
		answerTo(/pump septic tanks/i),
		/does not offer septic tank pumping/,
	)
	assert.match(
		answerTo(/hours/i),
		new RegExp(siteConfig.hours.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
	)
	assert.match(answerTo(/license/i), /C-36/)
	assert.match(answerTo(/license/i), /C-42/)
	assert.match(answerTo(/what does wade's/i), /engineered septic/)
	assert.match(answerTo(/^who is a licensed plumber/i), /1087260/)
	assert.match(answerTo(/^who installs septic systems/i), /not tank pumping/)
	assert.match(
		answerTo(/need a permit to install a septic system/i),
		/sewage disposal permit/,
	)
	assert.match(
		answerTo(/who designs a septic system/i),
		/registered civil engineer/,
	)
	assert.match(
		answerTo(/^who installs engineered septic systems/i),
		/enhanced or alternative/,
	)
	assert.match(
		answerTo(/^when is an engineered septic system needed/i),
		/cannot meet county standards/,
	)
	assert.match(
		answerTo(/^who repairs and replaces septic tanks/i),
		/repairs and replaces septic tanks/,
	)
	assert.match(
		answerTo(/^do i need a permit to repair or replace a septic tank/i),
		/minor maintenance/,
	)
})

test("homepage FAQ answers what Wade's does with confirmed facts", () => {
	// These answers are also the homepage FAQPage schema that AI assistants quote.
	for (const faq of faqs)
		assert.deepEqual(
			businessFactIssues(`${faq.question}\n${faq.answer}`),
			[],
			faq.question,
		)

	const answerTo = (question: RegExp) => {
		const faq = faqs.find((item) => question.test(item.question))
		assert.ok(faq, `homepage FAQ needs a question matching ${question}`)
		return faq.answer
	}
	assert.match(
		answerTo(/^who is a licensed plumber in santa cruz county\?$/i),
		/1087260/,
	)
	assert.match(
		answerTo(/^who installs septic systems in santa cruz county\?$/i),
		/system installation with engineers, not tank pumping/,
	)
	assert.match(
		answerTo(/^do i need a permit to install a septic system/i),
		/sewage disposal permit/,
	)
	assert.match(
		answerTo(/^who designs a septic system in santa cruz county/i),
		/does not replace the engineer/,
	)
	assert.match(
		answerTo(/^who installs water heaters in santa cruz county\?$/i),
		/tank and tankless/,
	)
	assert.match(
		answerTo(/^do i need a permit to replace a water heater/i),
		/plumbing permit is required to replace a water heater/,
	)
	assert.match(
		answerTo(/^who does drain cleaning in santa cruz county\?$/i),
		/slow sinks, tubs, toilets, and main lines/,
	)
	assert.match(
		answerTo(/^do i need a permit to clear a clogged drain/i),
		/not a pipe replacement/,
	)
	assert.match(
		answerTo(
			/^who installs engineered septic systems in santa cruz county\?$/i,
		),
		/enhanced or alternative/,
	)
	assert.match(
		answerTo(
			/^when is an engineered septic system needed in santa cruz county\?$/i,
		),
		/cannot meet county standards/,
	)
	assert.match(answerTo(/^what does wade's .* do\?$/i), /engineered septic/)
	assert.match(
		answerTo(/\bpump septic tanks\b/i),
		/^No\. .*does not offer septic tank pumping\./,
	)
	const pricing = answerTo(/\bquotes? free\b/i)
	assert.match(pricing, /^Yes, quotes are free\./)
	assert.ok(pricing.includes(siteConfig.pricing), pricing)
	const hours = answerTo(/\bhours\b/i)
	assert.ok(hours.includes(siteConfig.hours), hours)
	assert.ok(hours.includes(siteConfig.phone), hours)
	assert.ok(hours.includes(siteConfig.email), hours)
	assert.doesNotMatch(hours, /quote form|use the form|quote online/i)
})

function isLegacyHostRedirect(rule: { has?: Array<{ type?: string }> }) {
	return Boolean(rule.has?.some((condition) => condition.type === "host"))
}

/** Configured redirects plus Next's automatic trailing-slash normalization. */
async function redirectSources() {
	const { default: nextConfig } = await import("../../next.config")
	const rules = (await nextConfig.redirects?.()) ?? []
	const sources = rules
		.filter((rule) => !isLegacyHostRedirect(rule))
		.map((rule) => {
			const match = getPathMatch(rule.source)
			return {
				source: rule.source,
				matches: (pathname: string) => Boolean(match(pathname)),
			}
		})
	if (!nextConfig.trailingSlash && !nextConfig.skipTrailingSlashRedirect) {
		sources.push({
			source: "Next.js trailing-slash normalization",
			matches: (pathname: string) => /^\/(?!\/).+\/$/.test(pathname),
		})
	}
	return sources
}

test("sitemap and static App Router pages are not shadowed by redirects", async () => {
	const { buildSitemapEntries } = await import("../../lib/sitemap")
	const paths = new Set(
		(await buildSitemapEntries()).map((entry) => new URL(entry.url).pathname),
	)
	// Ranked archives are real browsing pages. Sitemap omits them as noindex.
	for (const file of sourceFiles(["app"], /^page\.[jt]sx?$/)) {
		const segments = path
			.relative("app", path.dirname(file))
			.split(path.sep)
			.filter((segment) => !/^\(.*\)$/.test(segment))
		if (segments.some((segment) => segment.includes("["))) continue
		paths.add(`/${segments.join("/")}`)
	}
	const redirects = await redirectSources()
	const problems: string[] = []
	for (const pathname of paths) {
		const redirect = redirects.find((rule) => rule.matches(pathname))
		if (redirect) problems.push(`${pathname} redirects (${redirect.source})`)
	}
	assert.deepEqual(problems, [])
})

for (const archive of ["popular", "trending"]) {
	test(`services ${archive} archive is not redirected`, async () => {
		const { default: nextConfig } = await import("../../next.config")
		for (const query of ["", "?page=2"]) {
			const response = await unstable_getResponseFromNextConfig({
				url: `https://example.com/services/${archive}${query}`,
				nextConfig,
			})
			assert.equal(response.status, 200)
			assert.equal(response.headers.get("location"), null)
		}
	})

	test(`services ${archive} markdown twin is not redirected`, async () => {
		const { default: nextConfig } = await import("../../next.config")
		const response = await unstable_getResponseFromNextConfig({
			url: `https://example.com/services/${archive}.md`,
			nextConfig,
		})
		assert.equal(response.status, 200)
		assert.equal(response.headers.get("location"), null)
	})
}

test("canonical origin is the www plumbing domain, never wadesinc.io", () => {
	assert.equal(siteConfig.url, "https://www.wadesplumbingandseptic.com")
	assert.equal(
		new URL(siteConfig.url).hostname,
		"www.wadesplumbingandseptic.com",
	)
	assert.equal(siteConfig.email, "support@wadesinc.io")
	assert.ok(!siteConfig.url.includes("wadesinc.io"))
	assert.ok(!absoluteUrl("/contact").includes("://wadesinc.io"))
	assert.ok(!absoluteUrl("/contact").includes("://www.wadesinc.io"))
	assert.equal(localBusinessJsonLd().url, siteConfig.url)
	assert.equal(websiteJsonLd().url, siteConfig.url)
	assert.equal(businessId.startsWith(`${siteConfig.url}/`), true)
})

test("schema and maintenance copy do not advertise tank pumping", () => {
	const about = localBusinessJsonLd().knowsAbout
	const names = about.map((item) =>
		typeof item === "string" ? item : item.name,
	)
	assert.ok(names.includes("Septic inspection"))
	assert.ok(!names.some((name: string) => /pumping/i.test(name)))
	const source = fs.readFileSync(
		"content/services/septic-tank-maintenance-and-care.md",
		"utf8",
	)
	assert.match(source, /title: Septic Inspection and Filter Care/)
	assert.match(source, /We do not pump[\s\n]+tanks/)
	assert.doesNotMatch(source, /title:.*[Pp]umping/)
})

test("wadesinc.io hosts 301 to the www origin with path and query", async () => {
	const { default: nextConfig } = await import("../../next.config")
	const { LEGACY_SITE_HOSTS } = await import("../../config/redirects")
	assert.deepEqual([...LEGACY_SITE_HOSTS], ["wadesinc.io", "www.wadesinc.io"])

	for (const host of LEGACY_SITE_HOSTS) {
		for (const [pathname, expectedPath] of [
			["/", "/"],
			["/contact?ref=nav", "/contact?ref=nav"],
			[
				"/service-area/santa-cruz-ca-plumbing-septic-services",
				"/service-area/santa-cruz-ca-plumbing-septic-services",
			],
			["/index.md", "/index.md"],
		] as const) {
			const response = await unstable_getResponseFromNextConfig({
				url: `https://${host}${pathname}`,
				nextConfig,
			})
			assert.equal(response.status, 301, `${host}${pathname}`)
			assert.equal(
				response.headers.get("location"),
				`${siteConfig.url}${expectedPath}`,
				`${host}${pathname}`,
			)
		}
	}

	const canonical = await unstable_getResponseFromNextConfig({
		url: `${siteConfig.url}/contact?ref=nav`,
		nextConfig,
	})
	assert.equal(canonical.status, 200)
	assert.equal(canonical.headers.get("location"), null)
})

test("/review redirects to the confirmed Google review URL", async () => {
	const { default: nextConfig } = await import("../../next.config")
	const response = await unstable_getResponseFromNextConfig({
		url: "https://example.com/review",
		nextConfig,
	})
	assert.equal(response.status, 308)
	assert.equal(response.headers.get("location"), siteConfig.googleReviewUrl)
})

test("legacy /services/{slug} aliases redirect to /service-offerings/{slug}", async () => {
	const { default: nextConfig } = await import("../../next.config")
	for (const slug of [
		"drain-cleaning",
		"engineered-septic-system-installation",
	]) {
		const response = await unstable_getResponseFromNextConfig({
			url: `https://example.com/services/${slug}?ref=nav`,
			nextConfig,
		})
		assert.equal(response.status, 308, slug)
		assert.equal(
			response.headers.get("location"),
			`https://example.com/service-offerings/${slug}?ref=nav`,
			slug,
		)
	}
})

test("retired campaign landing pages 308 to canonical service pages", async () => {
	const { default: nextConfig } = await import("../../next.config")
	for (const [source, destination] of [
		[
			"/septic-replacement-santa-cruz",
			"/service-offerings/septic-system-installation",
		],
		[
			"/engineered-septic-systems-santa-cruz-county",
			"/service-offerings/engineered-septic-system-installation",
		],
		[
			"/failed-septic-repair-replacement-santa-cruz-county",
			"/service-offerings/septic-tank-repair-and-replacement",
		],
		[
			"/plumbing-repair-services-santa-cruz-county",
			"/service-offerings/pipe-repair-and-replacement",
		],
		[
			"/water-main-sewer-line-repair-santa-cruz-county",
			"/service-offerings/water-line-repair-and-installation",
		],
	]) {
		for (const [from, to] of [
			[source, destination],
			[`/lp${source}`, destination],
			[`/expert-tips${source}`, destination],
			[`${source}.md`, `${destination}.md`],
		]) {
			const response = await unstable_getResponseFromNextConfig({
				url: `https://example.com${from}`,
				nextConfig,
			})
			assert.equal(response.status, 308, from)
			assert.equal(
				response.headers.get("location"),
				`https://example.com${to}`,
				from,
			)
		}
	}
})

test("pumping aliases 308 to inspection, not a pumping service page", async () => {
	const { default: nextConfig } = await import("../../next.config")
	for (const source of [
		"/santa-cruz/septic-pumping",
		"/service-offerings/septic-tank-cleaning-and-pumping",
		"/services/septic-tank-cleaning-and-pumping",
	]) {
		const response = await unstable_getResponseFromNextConfig({
			url: `https://example.com${source}`,
			nextConfig,
		})
		assert.equal(response.status, 308, source)
		assert.equal(
			response.headers.get("location"),
			"https://example.com/service-offerings/septic-tank-inspection-and-assessment",
			source,
		)
	}
})

test("retired /services/{slug} aliases skip the extra hop", async () => {
	const { default: nextConfig } = await import("../../next.config")
	for (const [slug, destination] of [
		[
			"septic-pumping",
			"/service-offerings/septic-tank-inspection-and-assessment",
		],
		["hydro-jetting-for-drain-clearing", "/service-offerings/hydro-jetting"],
		["septic-installation", "/service-offerings/septic-system-installation"],
	]) {
		for (const prefix of ["/services", "/service-offerings"]) {
			const response = await unstable_getResponseFromNextConfig({
				url: `https://example.com${prefix}/${slug}`,
				nextConfig,
			})
			assert.equal(response.status, 308, `${prefix}/${slug}`)
			assert.equal(
				response.headers.get("location"),
				`https://example.com${destination}`,
				`${prefix}/${slug}`,
			)
		}
	}
})

for (const archive of ["popular", "trending"]) {
	test(`expert-tips ${archive} archive is not redirected`, async () => {
		const { default: nextConfig } = await import("../../next.config")
		for (const query of ["", "?page=2&category=plumbing-tips"]) {
			const response = await unstable_getResponseFromNextConfig({
				url: `https://example.com/expert-tips/${archive}${query}`,
				nextConfig,
			})
			assert.equal(response.status, 200)
			assert.equal(response.headers.get("location"), null)
		}
	})

	test(`expert-tips ${archive} markdown twin is not redirected`, async () => {
		const { default: nextConfig } = await import("../../next.config")
		const response = await unstable_getResponseFromNextConfig({
			url: `https://example.com/expert-tips/${archive}.md`,
			nextConfig,
		})
		assert.equal(response.status, 200)
		assert.equal(response.headers.get("location"), null)
	})
}

test("legacy expert-tip article redirects preserve destinations and query strings", async () => {
	const { default: nextConfig } = await import("../../next.config")
	for (const [slug, destination] of [
		["septic-system-types-santa-cruz", "/septic-system-types-santa-cruz"],
		["popular-plumbing-tips", "/popular-plumbing-tips"],
		["trending-septic-tips", "/trending-septic-tips"],
		["popular-guide", "/popular-guide"],
		["trending-guide", "/trending-guide"],
		[
			"urgent-septic-failure-signs-santa-cruz",
			"/septic-trouble-signs-santa-cruz",
		],
		[
			"emergency-septic-solutions-santa-cruz",
			"/service-offerings/septic-tank-repair-and-replacement",
		],
		[
			"septic-pumping-essentials-santa-cruz",
			"/service-offerings/septic-tank-inspection-and-assessment",
		],
		[
			"understanding-the-cost-of-septic-pumping-in-santa-cruz-county",
			"/service-offerings/septic-tank-inspection-and-assessment",
		],
		["emergency-plumber-santa-cruz-county", "/contact"],
		["about", "/about-us"],
		["blog", "/expert-tips"],
	]) {
		const response = await unstable_getResponseFromNextConfig({
			url: `https://example.com/expert-tips/${slug}?ref=guide`,
			nextConfig,
		})
		assert.equal(response.status, 308, slug)
		assert.equal(
			response.headers.get("location"),
			`https://example.com${destination}?ref=guide`,
			slug,
		)
	}
})

test("llms.txt and llms-full.txt link only to live, indexable pages", async () => {
	const { buildSitemapEntries } = await import("../../lib/sitemap")
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const live = new Set(
		(await buildSitemapEntries()).map((entry) => entry.url.replace(/\/$/, "")),
	)
	for (const file of [
		"llms.txt",
		...llmsFullFilePaths().map((path) => path.slice(1)),
	])
		live.add(`${siteConfig.url}/${file}`)
	const redirects = await redirectSources()
	const corpus = await buildLlmsFullCorpus()
	const bodies: Array<[string, string]> = [
		["llms.txt", await routeText("../../app/llms.txt/route")],
		...corpus.files.map(
			(file) => [file.path.slice(1), file.body] as [string, string],
		),
	]

	for (const [route, body] of bodies) {
		const links = new Set(
			[
				...body.matchAll(
					/https:\/\/www\.wadesplumbingandseptic\.com[^\s)>\]"']*/g,
				),
			].map(([url]) => url.replace(/[#?].*$/, "").replace(/[.,;:]+$/, "")),
		)
		assert.ok(links.size > 0, route)
		const problems: string[] = []
		for (const url of links) {
			const pathname = url.slice(siteConfig.url.length) || "/"
			const htmlPath = htmlPathnameFromMarkdown(pathname)
			if (isStaticSitePath(htmlPath) || isStaticSitePath(pathname)) continue
			const htmlUrl =
				htmlPath === "/" ? siteConfig.url : `${siteConfig.url}${htmlPath}`
			const redirect = redirects.find(
				(rule) => rule.matches(pathname) || rule.matches(htmlPath),
			)
			if (redirect) problems.push(`${pathname} redirects (${redirect.source})`)
			else if (
				!live.has(url.replace(/\/$/, "")) &&
				!live.has(htmlUrl.replace(/\/$/, "")) &&
				url !== siteConfig.url
			)
				problems.push(`${pathname} is not in the sitemap`)
		}
		assert.deepEqual(problems, [], route)
	}
})

test("Markdown internal links point at final URLs, not redirects", async () => {
	// Pages, services and posts feed llms-full.txt and the rendered site, so a
	// stale link costs crawlers and readers an extra redirect hop.
	const redirects = await redirectSources()
	const problems: string[] = []
	for (const file of sourceFiles(["content"], /\.md$/)) {
		const text = fs.readFileSync(file, "utf8")
		for (const [, href] of text.matchAll(/\]\((\/(?!\/)[^)\s#?]*)/g)) {
			const redirect = redirects.find((rule) => rule.matches(href))
			if (redirect)
				problems.push(`${file}: ${href} redirects (${redirect.source})`)
		}
	}
	assert.deepEqual(problems, [])
})

test("Markdown internal links point at pages that exist", async () => {
	// The redirect guard above cannot see a link that matches no route at all
	// (for example /lp/service-offerings/<slug>, which 404s).
	const { buildSitemapEntries, SITEMAP_EXCLUDED_PATHS } =
		await import("../../lib/sitemap")
	const live = new Set([
		...SITEMAP_EXCLUDED_PATHS,
		...(await buildSitemapEntries()).map(
			(entry) =>
				entry.url.slice(siteConfig.url.length).replace(/\/$/, "") || "/",
		),
	])
	const problems: string[] = []
	for (const file of sourceFiles(["content"], /\.md$/)) {
		const text = fs.readFileSync(file, "utf8")
		for (const [, href] of text.matchAll(/\]\((\/(?!\/)[^)\s#?]*)/g)) {
			const pathname = href.replace(/\/$/, "") || "/"
			if (live.has(pathname)) continue
			if (fs.existsSync(path.join("public", pathname))) continue
			problems.push(`${file}: ${href} is not a page on the site`)
		}
	}
	assert.deepEqual(problems, [])
})

test("TSX and lib hrefs point at pages that exist", async () => {
	const { buildSitemapEntries, SITEMAP_EXCLUDED_PATHS } =
		await import("../../lib/sitemap")
	const live = new Set([
		...SITEMAP_EXCLUDED_PATHS,
		"/sitemap.xml",
		"/robots.txt",
		"/manifest.webmanifest",
		"/icon.svg",
		"/icons.svg",
		"/contact.vcf",
		"/review",
		"/api/quote",
		"/api/tips-signup",
		"/api/page-view",
		"/api/search-index",
		"/api/og",
		...(await buildSitemapEntries()).map(
			(entry) =>
				entry.url.slice(siteConfig.url.length).replace(/\/$/, "") || "/",
		),
	])
	const problems: string[] = []
	for (const file of sourceFiles(["app", "components", "lib"], /\.tsx?$/)) {
		const text = fs.readFileSync(file, "utf8")
		for (const [, href] of text.matchAll(
			/(?:href\s*[:=]\s*)["'](\/(?!\/)[^"'`${]*)["']/g,
		)) {
			const pathname = href.replace(/[?#].*$/, "").replace(/\/$/, "") || "/"
			if (live.has(pathname)) continue
			if (fs.existsSync(path.join("public", pathname))) continue
			if (pathname.startsWith("/images/")) continue
			problems.push(`${file}: ${href} is not a page on the site`)
		}
	}
	assert.deepEqual(problems, [])
})

test("robots.txt welcomes search and AI crawlers with the same private paths blocked", async () => {
	const { default: robots } = await import("../../app/robots")
	const config = robots()
	assert.equal(config.sitemap, `${siteConfig.url}/sitemap.xml`)
	const rules = Array.isArray(config.rules) ? config.rules : [config.rules]
	const star = rules.find((rule) => rule.userAgent === "*")
	assert.ok(star)
	assert.deepEqual(star.disallow, crawlerDisallow)
	// Blocking build assets keeps Google from rendering pages the way people see them.
	assert.ok(
		crawlerDisallow.every(
			(path) => !"/_next/static/chunks/app.js".startsWith(path),
		),
		"robots.txt must not block /_next/ assets",
	)

	for (const bot of [
		"GPTBot",
		"OAI-SearchBot",
		"ChatGPT-User",
		"ClaudeBot",
		"Claude-SearchBot",
		"Claude-User",
		"PerplexityBot",
		"Perplexity-User",
		"Google-Extended",
		"Applebot-Extended",
		"Bingbot",
		"CCBot",
	])
		assert.ok(welcomedCrawlers.includes(bot), bot)

	for (const bot of welcomedCrawlers) {
		const groups = rules.filter((rule) => [rule.userAgent].flat().includes(bot))
		assert.equal(groups.length, 1, bot)
		assert.equal(groups[0].allow, "/", bot)
		assert.deepEqual(groups[0].disallow, crawlerDisallow, bot)
	}
})

test("every tel: link and call/text phone mention uses the business number", () => {
	const expected = `1${phoneDigits}`
	const problems: string[] = []
	const files = [
		...sourceFiles(["content"], /\.md$/),
		...sourceFiles(["app", "components", "lib"], /\.tsx?$/),
	]
	for (const file of files) {
		const source = fs.readFileSync(file, "utf8")
		for (const [, number] of source.matchAll(
			/tel:(\+?[0-9][0-9.()-]*[0-9])/g,
		)) {
			if (`tel:${number}` !== siteConfig.phoneHref)
				problems.push(`${file}: tel:${number}`)
		}
		for (const [, number] of source.matchAll(
			/\b(?:call|text)(?:\s+(?:us|now|today|at))*[\s:]+\[?(\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4})/gi,
		))
			if (normalizePhone(number) !== expected)
				problems.push(`${file}: ${number}`)
	}
	assert.deepEqual(problems, [])
})
