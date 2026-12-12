import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { ContentDocument } from "../../lib/content"
import { normalizeConversion } from "../../lib/content-conversion"
import {
	businessId,
	heldFaqClaim,
	localBusinessJsonLd,
	santaCruzCountyId,
	serviceAreaRefsJsonLd,
	serviceFaqJsonLd,
	serviceJsonLd,
} from "../../lib/seo"
import { businessFactIssues } from "./business-facts"
import { serviceAreaLocations } from "../../lib/service-areas"
import {
	extractServiceFaqs,
	parseServiceSections,
} from "../../lib/service-sections"
import { siteConfig } from "../../lib/site"

const servicesDir = path.join("content", "services")

const services = fs
	.readdirSync(servicesDir)
	.filter((file) => file.endsWith(".md"))
	.map((file) => {
		const raw = fs.readFileSync(path.join(servicesDir, file), "utf8")
		return {
			slug: file.replace(/\.md$/, ""),
			body: raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ""),
		}
	})

function faqSectionsFor(body: string) {
	return parseServiceSections(body).sections.filter(
		(section) => section.kind === "faq",
	)
}

function documentFor(slug: string): ContentDocument {
	const title = "Sample service"
	const description = "Sample service description"
	return {
		slug,
		title,
		description,
		category: "Plumbing",
		content: "",
		conversion: normalizeConversion(null, { slug, title, description }),
	}
}

test("every service FAQ section shows its questions instead of rendering empty", () => {
	assert.ok(services.length > 0)
	const empty: string[] = []
	let withFaq = 0
	for (const service of services) {
		for (const section of faqSectionsFor(service.body)) {
			if (section.faqs.length === 0) empty.push(service.slug)
			else withFaq++
		}
	}
	assert.deepEqual(empty, [])
	assert.ok(
		withFaq >= 40,
		`expected FAQ pairs on most services, got ${withFaq}`,
	)
})

test("service FAQs use section headings that the page and schema can discover", () => {
	const nested = services.flatMap((service) =>
		[
			...service.body.matchAll(
				/^#{3,6}\s+([^\n]*(?:\bFAQs?\b|Frequently Asked)[^\n]*)$/gim,
			),
		].map((match) => `${service.slug}: ${match[0]}`),
	)
	assert.deepEqual(nested, [], "FAQ sections must use H2 headings")

	const expected = new Map([
		["septic-system-abandonment", 5],
		["septic-system-certification", 5],
	])
	for (const [slug, count] of expected) {
		const service = services.find((item) => item.slug === slug)
		assert.ok(service, slug)
		const visible = faqSectionsFor(service.body).flatMap(
			(section) => section.faqs,
		)
		assert.ok(
			visible.length >= count,
			`${slug}: expected at least ${count} visible FAQ answers, got ${visible.length}`,
		)
		assert.ok(
			serviceFaqJsonLd(visible),
			`${slug}: expected eligible FAQ schema`,
		)
	}
})

test("engineered septic FAQ schema covers towns, when needed, permit, and quote", () => {
	const service = services.find(
		(item) => item.slug === "engineered-septic-system-installation",
	)
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const installer = visible.find((faq) =>
		/who installs engineered septic systems/i.test(faq.question),
	)
	assert.ok(installer, "engineered septic should say who installs")
	assert.match(installer.answer, /1087260/)
	assert.match(installer.answer, /does not pump tanks/)
	assert.match(installer.answer, /selected nearby foothill/)
	assert.match(installer.answer, /address-specific/)
	assert.match(installer.answer, /from your engineer/)
	assert.doesNotMatch(
		installer.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.match(intro, /does not pump tanks/)
	assert.match(intro, /conventional tank and gravity/)
	assert.doesNotMatch(intro, /the other towns on our/)
	assert.doesNotMatch(intro, /that is our specialty/)
	const whenNeeded = visible.find((faq) =>
		/engineered septic system needed instead of a conventional/i.test(
			faq.question,
		),
	)
	assert.ok(whenNeeded, "engineered septic should say when it is needed")
	assert.match(whenNeeded.answer, /cannot meet county standards/)
	assert.match(whenNeeded.answer, /enhanced treatment or alternative dispersal/)
	const permit = visible.find((faq) =>
		/need a permit to install an engineered septic/i.test(faq.question),
	)
	assert.ok(permit, "engineered septic should answer the permit question")
	assert.match(permit.answer, /sewage disposal permit/)
	assert.match(permit.answer, /does not pump tanks/)
	const designFaq = visible.find((faq) =>
		/does wade's design the engineered septic/i.test(faq.question),
	)
	assert.ok(designFaq, "engineered septic should say Wade's does not design")
	assert.match(designFaq.answer, /^No\./)
	assert.match(designFaq.answer, /licensed designer/)
	const vs = visible.find((faq) =>
		/different from septic system installation or septic design/i.test(
			faq.question,
		),
	)
	assert.ok(vs, "engineered septic should split the sibling service pages")
	assert.match(vs.answer, /parent page/)
	assert.match(vs.answer, /septic tank design and engineering/i)
	const ossp = visible.find((faq) =>
		/service contract after it is installed/i.test(faq.question),
	)
	assert.ok(ossp, "engineered septic should mention the OSSP contract")
	assert.match(ossp.answer, /Onsite System Service Provider/)
	assert.doesNotMatch(ossp.answer, /certified/)
	const pumping = visible.find((faq) =>
		/does wade's pump septic tanks/i.test(faq.question),
	)
	assert.ok(pumping, "engineered septic should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(installer.question), names.join(" | "))
	assert.ok(names.includes(whenNeeded.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(designFaq.question), names.join(" | "))
	assert.ok(names.includes(vs.question), names.join(" | "))
	assert.ok(names.includes(ossp.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	assert.ok(names.includes(quote.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assert.match(service.body, /OWTS New Development/)
	assert.match(service.body, /Qualified Professionals/)
	assert.match(service.body, /Local Agency Management Program/)
	assert.match(service.body, /Maintenance of an OWTS/)
	assert.match(service.body, /owts_policy\.html/)
	assert.match(service.body, /Get a Free Quote/)
	assert.match(service.body, /service-offerings\/septic-system-installation/)
	assert.match(
		service.body,
		/service-offerings\/septic-tank-design-and-engineering/,
	)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	assert.doesNotMatch(service.body, /\bwe design\b/i)
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		"engineered septic copy must pass business-fact guards",
	)
})

test("septic installation FAQ schema includes permit, designer, and coverage answers", () => {
	const service = services.find(
		(item) => item.slug === "septic-system-installation",
	)
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const installer = visible.find((faq) =>
		/who installs septic systems/i.test(faq.question),
	)
	assert.ok(installer, "septic installation should say who installs")
	assert.match(installer.answer, /1087260/)
	assert.match(installer.answer, /does not pump tanks/)
	assert.match(installer.answer, /selected nearby foothill/)
	assert.match(installer.answer, /address-specific/)
	assert.doesNotMatch(
		installer.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.match(intro, /does not pump tanks/)
	assert.doesNotMatch(intro, /the other towns on our/)
	const permit = visible.find((faq) => /need a permit/i.test(faq.question))
	assert.ok(permit, "septic installation should answer the permit question")
	assert.match(permit.answer, /sewage disposal permit/)
	assert.match(permit.answer, /does not pump tanks/)
	const designer = visible.find((faq) =>
		/who designs a septic system/i.test(faq.question),
	)
	assert.ok(
		designer,
		"septic installation should name designer versus installer",
	)
	assert.match(designer.answer, /registered civil engineer/)
	assert.match(designer.answer, /1087260/)
	const enhanced = visible.find((faq) =>
		/conventional and an enhanced/i.test(faq.question),
	)
	assert.ok(
		enhanced,
		"septic installation should explain conventional vs enhanced",
	)
	assert.match(enhanced.answer, /septic tank and leach field/)
	assert.match(enhanced.answer, /enhanced treatment/i)
	const pumping = visible.find((faq) =>
		/does wade's pump septic tanks/i.test(faq.question),
	)
	assert.ok(pumping, "septic installation should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(installer.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(designer.question), names.join(" | "))
	assert.ok(names.includes(enhanced.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	const designFaq = visible.find((faq) =>
		/does wade's design/i.test(faq.question),
	)
	assert.ok(designFaq)
	assert.match(designFaq.answer, /licensed designer/)
	assert.ok(
		names.includes(designFaq.question),
		"confirmed license language should stay in FAQ schema",
	)
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assert.match(service.body, /OWTS New Development/)
	assert.match(service.body, /Qualified Professionals/)
	assert.match(service.body, /Local Agency Management Program/)
	assert.match(service.body, /owts_policy\.html/)
	assert.match(service.body, /Get a Free Quote/)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		"septic installation copy must pass business-fact guards",
	)
})

test("septic tank repair FAQ schema covers towns, repair vs replace, permit, and quote", () => {
	const service = services.find(
		(item) => item.slug === "septic-tank-repair-and-replacement",
	)
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const installer = visible.find((faq) =>
		/who repairs and replaces septic tanks/i.test(faq.question),
	)
	assert.ok(installer, "tank repair should say who does the work")
	assert.match(installer.answer, /1087260/)
	assert.match(installer.answer, /does not pump tanks/)
	assert.match(installer.answer, /selected nearby foothill/)
	assert.match(installer.answer, /address-specific/)
	assert.doesNotMatch(
		installer.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.match(intro, /does not pump tanks/)
	assert.match(intro, /baffles, lids, risers/)
	assert.doesNotMatch(intro, /the other towns on our/)
	const vs = visible.find((faq) =>
		/tank needs repair versus replacement/i.test(faq.question),
	)
	assert.ok(vs, "tank repair should split repair versus replacement")
	assert.match(vs.answer, /structurally sound/)
	assert.match(vs.answer, /cracked, collapsed, leaking/)
	const permit = visible.find((faq) =>
		/need a permit to repair or replace a septic tank/i.test(faq.question),
	)
	assert.ok(permit, "tank repair should answer the permit question")
	assert.match(permit.answer, /sewage disposal permit/)
	assert.match(permit.answer, /minor maintenance/)
	assert.match(permit.answer, /does not pump tanks/)
	const designFaq = visible.find((faq) =>
		/does wade's design the replacement tank/i.test(faq.question),
	)
	assert.ok(designFaq, "tank repair should say Wade's does not design")
	assert.match(designFaq.answer, /^No\./)
	assert.match(designFaq.answer, /licensed designer/)
	const sibling = visible.find((faq) =>
		/different from septic system installation or leach field repair/i.test(
			faq.question,
		),
	)
	assert.ok(sibling, "tank repair should split the sibling service pages")
	assert.match(sibling.answer, /new or replacement system/)
	assert.match(sibling.answer, /drainfield/)
	const emptying = visible.find((faq) =>
		/empty the tank before a replacement/i.test(faq.question),
	)
	assert.ok(emptying, "tank repair should say Wade's does not empty tanks")
	assert.match(emptying.answer, /^No\./)
	assert.match(emptying.answer, /does not pump tanks/)
	const pumping = visible.find((faq) =>
		/does wade's pump septic tanks/i.test(faq.question),
	)
	assert.ok(pumping, "tank repair should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(installer.question), names.join(" | "))
	assert.ok(names.includes(vs.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(designFaq.question), names.join(" | "))
	assert.ok(names.includes(sibling.question), names.join(" | "))
	assert.ok(names.includes(emptying.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	assert.ok(names.includes(quote.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assert.match(service.body, /OWTS Repair and Upgrades/)
	assert.match(service.body, /OWTSRepair\.aspx/)
	assert.match(service.body, /Qualified Professionals/)
	assert.match(service.body, /Local Agency Management Program/)
	assert.match(service.body, /SepticTankDestruction/)
	assert.match(service.body, /owts_policy\.html/)
	assert.match(service.body, /Get a Free Quote/)
	assert.match(service.body, /service-offerings\/septic-system-installation/)
	assert.match(
		service.body,
		/service-offerings\/septic-tank-leach-field-repair-and-replacement/,
	)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	assert.doesNotMatch(service.body, /\bwe design\b/i)
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		"tank repair copy must pass business-fact guards",
	)
})

test("water heater installation FAQ schema covers tank, tankless, permit, and strapping", () => {
	const service = services.find(
		(item) => item.slug === "water-heater-installation",
	)
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const installer = visible.find((faq) =>
		/who installs water heaters/i.test(faq.question),
	)
	assert.ok(installer, "water heater page should say who installs")
	assert.match(installer.answer, /tank and tankless/)
	assert.match(installer.answer, /1087260/)
	assert.match(installer.answer, /selected nearby foothill/)
	assert.match(installer.answer, /address-specific/)
	assert.doesNotMatch(
		installer.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.doesNotMatch(intro, /the other towns on our/)
	const permit = visible.find((faq) =>
		/need a permit to replace a water heater/i.test(faq.question),
	)
	assert.ok(permit, "water heater page should answer the permit question")
	assert.match(
		permit.answer,
		/plumbing permit is required to replace a water heater/,
	)
	const strap = visible.find((faq) => /seismic strapping/i.test(faq.question))
	assert.ok(strap, "water heater page should answer the strapping question")
	assert.match(strap.answer, /19211/)
	const expansion = visible.find((faq) => /expansion tank/i.test(faq.question))
	assert.ok(
		expansion,
		"water heater page should answer the expansion tank question",
	)
	assert.match(expansion.answer, /608\.3/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(installer.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(strap.question), names.join(" | "))
	assert.ok(names.includes(expansion.question), names.join(" | "))
	assert.ok(
		visible.length >= 6,
		`expected a full FAQ set, got ${visible.length}`,
	)
})

test("drain cleaning FAQ schema covers towns, permit, fixture vs main, and quote", () => {
	const service = services.find((item) => item.slug === "drain-cleaning")
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const cleaner = visible.find((faq) =>
		/who does drain cleaning/i.test(faq.question),
	)
	assert.ok(cleaner, "drain cleaning page should say who does the work")
	assert.match(cleaner.answer, /1087260/)
	assert.match(cleaner.answer, /selected nearby foothill/)
	assert.match(cleaner.answer, /address-specific/)
	assert.doesNotMatch(
		cleaner.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.doesNotMatch(intro, /the other towns on our/)
	const permit = visible.find((faq) =>
		/need a permit to clear a clogged drain/i.test(faq.question),
	)
	assert.ok(permit, "drain cleaning page should answer the permit question")
	assert.match(permit.answer, /not a pipe replacement/)
	assert.match(permit.answer, /drainage piping is installed/)
	const fixture = visible.find((faq) =>
		/fixture clog or a main line/i.test(faq.question),
	)
	assert.ok(fixture, "drain cleaning page should split fixture vs main line")
	assert.match(fixture.answer, /several fixtures/i)
	const snake = visible.find((faq) =>
		/snaking and hydro jetting/i.test(faq.question),
	)
	assert.ok(snake, "drain cleaning page should explain snaking vs jetting")
	assert.match(snake.answer, /localized clog/)
	const chemical = visible.find((faq) =>
		/chemical drain openers/i.test(faq.question),
	)
	assert.ok(chemical, "drain cleaning page should answer the chemical question")
	assert.match(
		chemical.answer,
		/Avoid chemical drain openers|avoiding chemical/,
	)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping, "drain cleaning page should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(cleaner.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(fixture.question), names.join(" | "))
	assert.ok(names.includes(chemical.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assert.match(service.body, /When is a Plumbing Permit Required/)
	assert.match(service.body, /Env-FOG-Fats-Oil-Grease/)
	assert.match(service.body, /Env-ThinkBeforeYouFlush/)
	assert.match(service.body, /how-care-your-septic-system/)
	assert.match(service.body, /Get a Free Quote/)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		"drain cleaning copy must pass business-fact guards",
	)
})

test("hydro jetting FAQ schema covers towns, permit, when it is right, and quote", () => {
	const service = services.find((item) => item.slug === "hydro-jetting")
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const jetter = visible.find((faq) =>
		/who does hydro jetting/i.test(faq.question),
	)
	assert.ok(jetter, "hydro jetting page should say who does the work")
	assert.match(jetter.answer, /1087260/)
	assert.match(jetter.answer, /selected nearby foothill/)
	assert.match(jetter.answer, /address-specific/)
	assert.doesNotMatch(
		jetter.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.doesNotMatch(intro, /the other towns on our/)
	const permit = visible.find((faq) =>
		/need a permit to hydro jet a drain/i.test(faq.question),
	)
	assert.ok(permit, "hydro jetting page should answer the permit question")
	assert.match(permit.answer, /not a pipe replacement/)
	assert.match(permit.answer, /drainage piping is installed/)
	const when = visible.find((faq) =>
		/what is hydro jetting, and when is it the right fix/i.test(faq.question),
	)
	assert.ok(when, "hydro jetting page should say when jetting is the right fix")
	assert.match(when.answer, /pipe is still intact/)
	const snake = visible.find((faq) =>
		/snaking and hydro jetting/i.test(faq.question),
	)
	assert.ok(snake, "hydro jetting page should explain snaking vs jetting")
	assert.match(snake.answer, /localized clog/)
	const broken = visible.find((faq) =>
		/pipe is broken or collapsed/i.test(faq.question),
	)
	assert.ok(
		broken,
		"hydro jetting page should say jetting is not a pipe repair",
	)
	assert.match(broken.answer, /^No\./)
	assert.match(broken.answer, /does not fix them/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping, "hydro jetting page should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	assert.match(pumping.answer, /registered liquid waste hauler/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(jetter.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(when.question), names.join(" | "))
	assert.ok(names.includes(broken.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assert.match(service.body, /When is a Plumbing Permit Required/)
	assert.match(service.body, /Env-FOG-Fats-Oil-Grease/)
	assert.match(service.body, /Env-ThinkBeforeYouFlush/)
	assert.match(service.body, /how-care-your-septic-system/)
	assert.match(service.body, /PumperTruckCompanies/)
	assert.match(service.body, /Get a Free Quote/)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		"hydro jetting copy must pass business-fact guards",
	)
})

test("leak detection FAQ schema covers towns, permit, meter test, and quote", () => {
	const service = services.find((item) => item.slug === "leak-detection")
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const locator = visible.find((faq) =>
		/who does leak detection/i.test(faq.question),
	)
	assert.ok(locator, "leak detection page should say who does the work")
	assert.match(locator.answer, /1087260/)
	assert.match(locator.answer, /selected nearby foothill/)
	assert.match(locator.answer, /address-specific/)
	assert.doesNotMatch(
		locator.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.doesNotMatch(intro, /the other towns on our/)
	const permit = visible.find((faq) =>
		/need a permit to find or fix a leak/i.test(faq.question),
	)
	assert.ok(permit, "leak detection page should answer the permit question")
	assert.match(permit.answer, /locating work, not a pipe replacement/)
	assert.match(permit.answer, /does not replace or rearrange/)
	const meter = visible.find((faq) => /water meter test/i.test(faq.question))
	assert.ok(meter, "leak detection page should explain the meter test")
	assert.match(meter.answer, /two hours/)
	const slab = visible.find((faq) =>
		/fixture leak from a hidden leak/i.test(faq.question),
	)
	assert.ok(slab, "leak detection page should split fixture vs hidden vs slab")
	assert.match(slab.answer, /slab/i)
	const well = visible.find((faq) => /on a well/i.test(faq.question))
	assert.ok(well, "leak detection page should answer the well-home question")
	assert.match(well.answer, /no utility meter|no utility bill/i)
	const mold = visible.find((faq) => /cause mold/i.test(faq.question))
	assert.ok(mold, "leak detection page should answer the mold question")
	assert.match(mold.answer, /moisture control/)
	const pumping = visible.find((faq) =>
		/septic leaks or tank pumping/i.test(faq.question),
	)
	assert.ok(pumping, "leak detection page should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(locator.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(meter.question), names.join(" | "))
	assert.ok(names.includes(mold.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assert.match(service.body, /When is a Plumbing Permit Required/)
	assert.match(service.body, /watersense\/fix-leak-week/)
	assert.match(service.body, /brief-guide-mold-moisture-and-your-home/)
	assert.match(service.body, /Rules-of-Water-Waste/)
	assert.match(service.body, /Get a Free Quote/)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		"leak detection copy must pass business-fact guards",
	)
})

test("pipe repair FAQ schema covers towns, permit, repair vs repipe, and quote", () => {
	const service = services.find(
		(item) => item.slug === "pipe-repair-and-replacement",
	)
	assert.ok(service)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const repair = visible.find((faq) =>
		/who does pipe repair and replacement/i.test(faq.question),
	)
	assert.ok(repair, "pipe repair page should say who does the work")
	assert.match(repair.answer, /1087260/)
	assert.match(repair.answer, /selected nearby foothill/)
	assert.match(repair.answer, /address-specific/)
	assert.doesNotMatch(
		repair.answer,
		/the other towns on our service areas page/,
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.doesNotMatch(intro, /the other towns on our/)
	const permit = visible.find((faq) =>
		/need a permit to repair or replace pipes/i.test(faq.question),
	)
	assert.ok(permit, "pipe repair page should answer the permit question")
	assert.match(permit.answer, /does not replace or rearrange/)
	assert.match(permit.answer, /whole-house repipe needs a permit/)
	const vs = visible.find((faq) =>
		/repair one leak or repipe the house/i.test(faq.question),
	)
	assert.ok(vs, "pipe repair page should split section repair vs repipe")
	assert.match(vs.answer, /single pinhole/i)
	const waterLine = visible.find((faq) =>
		/pipe repair and water line repair/i.test(faq.question),
	)
	assert.ok(
		waterLine,
		"pipe repair page should split house piping vs the buried water line",
	)
	assert.match(waterLine.answer, /meter or well/)
	const galvanized = visible.find((faq) =>
		/galvanized pipe need to be replaced/i.test(faq.question),
	)
	assert.ok(
		galvanized,
		"pipe repair page should answer the galvanized question",
	)
	assert.match(galvanized.answer, /source of lead/)
	const sewer = visible.find((faq) =>
		/re-pipe the same as replacing a sewer line/i.test(faq.question),
	)
	assert.ok(
		sewer,
		"pipe repair page should split a repipe from a sewer replacement",
	)
	assert.match(sewer.answer, /^No\./)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping, "pipe repair page should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Call 831\.225\.4344/)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(repair.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(vs.question), names.join(" | "))
	assert.ok(names.includes(galvanized.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assert.match(service.body, /When is a Plumbing Permit Required/)
	assert.match(service.body, /sources-lead-drinking-water-text-only/)
	assert.match(service.body, /protect-your-tap-quick-check-lead/)
	assert.match(service.body, /Get a Free Quote/)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		"pipe repair copy must pass business-fact guards",
	)
})

function assertRefreshedServiceGuards(
	service: { slug: string; body: string },
	sourceNeedles: string[],
) {
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /selected nearby foothill/)
	assert.match(intro, /Los Gatos/)
	assert.match(intro, /Saratoga/)
	assert.doesNotMatch(intro, /the other towns on our/)
	assert.match(service.body, /Get a Free Quote/)
	assert.doesNotMatch(
		service.body,
		/Satisfaction guaranteed|Since 2005|Fast response/,
	)
	assert.doesNotMatch(service.body, /24\s*\/\s*7|same-day|emergency/i)
	assert.doesNotMatch(service.body, /\$\s*\d/)
	assert.doesNotMatch(service.body, /\bwe offer septic(?: tank)? pumping\b/i)
	for (const needle of sourceNeedles) {
		assert.match(service.body, new RegExp(needle), `${service.slug}: ${needle}`)
	}
	assert.deepEqual(
		businessFactIssues(service.body),
		[],
		`${service.slug} copy must pass business-fact guards`,
	)
}

function visibleFaqsFor(slug: string) {
	const service = services.find((item) => item.slug === slug)
	assert.ok(service, slug)
	const visible = faqSectionsFor(service.body).flatMap(
		(section) => section.faqs,
	)
	const schema = serviceFaqJsonLd(visible)
	assert.ok(schema, `${slug}: expected FAQPage schema`)
	return { service, visible, schema }
}

test("trenchless sewer FAQ schema covers towns, permit, when it is right, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"trenchless-sewer-line-replacement",
	)
	const who = visible.find((faq) =>
		/who does trenchless sewer line replacement/i.test(faq.question),
	)
	assert.ok(who, "trenchless page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	assert.match(who.answer, /address-specific/)
	const permit = visible.find((faq) =>
		/need a permit to replace a sewer line/i.test(faq.question),
	)
	assert.ok(permit, "trenchless page should answer the permit question")
	assert.match(permit.answer, /drainage piping is installed/)
	const every = visible.find((faq) =>
		/can every sewer be replaced trenchless/i.test(faq.question),
	)
	assert.ok(every, "trenchless page should say not every pipe qualifies")
	assert.match(every.answer, /^No\./)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping, "trenchless page should say Wade's does not pump")
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(
		quote.answer,
		/Quotes are free\. Flat-rate pricing, quoted on site before work begins\./,
	)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(names.includes(pumping.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"City-Sanitary-Sewer-System",
		"Sewer-Lateral-Ordinance",
		"SewerLateralResources",
		"usanorth811",
		"PumperTruckCompanies",
	])
})

test("water line FAQ schema covers towns, permit, owner split, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"water-line-repair-and-installation",
	)
	const who = visible.find((faq) =>
		/who does water line repair/i.test(faq.question),
	)
	assert.ok(who, "water line page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to replace a water line/i.test(faq.question),
	)
	assert.ok(permit, "water line page should answer the permit question")
	assert.match(permit.answer, /Replacing the service line needs a permit/)
	const split = visible.find((faq) =>
		/who pays for the line from the street/i.test(faq.question),
	)
	assert.ok(
		split,
		"water line page should explain the owner versus utility split",
	)
	assert.match(split.answer, /after the meter/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"Rules-of-Water-Waste",
		"Meters-and-Service",
		"usanorth811",
		"Facts-Figures-Maps",
		"GP_AppL_",
	])
})

test("toilet repair FAQ schema covers towns, permit, running toilet, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor("toilet-repair")
	const who = visible.find((faq) =>
		/who does toilet repair/i.test(faq.question),
	)
	assert.ok(who, "toilet page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to repair or replace a toilet/i.test(faq.question),
	)
	assert.ok(permit, "toilet page should answer the permit question")
	assert.match(permit.answer, /fixture replacement/)
	const water = visible.find((faq) =>
		/running toilet waste much water/i.test(faq.question),
	)
	assert.ok(water, "toilet page should cite WaterSense leak volume")
	assert.match(water.answer, /200 gallons a day/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"fix-leak-week",
		"Env-ThinkBeforeYouFlush",
		"how-care-your-septic-system",
	])
})

test("gas line FAQ schema covers towns, permit, odor steps, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor("gas-line-repair")
	const who = visible.find((faq) =>
		/who does gas line repair/i.test(faq.question),
	)
	assert.ok(who, "gas line page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	assert.match(who.answer, /call 911/)
	const permit = visible.find((faq) =>
		/need a permit to repair a gas line/i.test(faq.question),
	)
	assert.ok(permit, "gas line page should answer the permit question")
	assert.match(permit.answer, /gas piping is installed/)
	const odor = visible.find((faq) => /smell gas/i.test(faq.question))
	assert.ok(odor, "gas line page should say what to do if you smell gas")
	assert.match(odor.answer, /Leave the building on foot/)
	assert.match(odor.answer, /1-800-743-5000/)
	assert.doesNotMatch(odor.answer, /emergenc/i)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"gas-safety",
		"usanorth811",
	])
})

test("septic inspection FAQ schema covers towns, sale report split, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"septic-tank-inspection-and-assessment",
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /engineer/)
	assert.match(intro, /does not pump tanks/)
	const who = visible.find((faq) =>
		/who inspects septic tanks/i.test(faq.question),
	)
	assert.ok(who, "inspection page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /with your engineer/)
	assert.match(who.answer, /does not pump tanks/)
	const sale = visible.find((faq) =>
		/same as the county sale pumping report/i.test(faq.question),
	)
	assert.ok(sale, "inspection page should split Wade's from the hauler report")
	assert.match(sale.answer, /^No\./)
	assert.match(sale.answer, /registered liquid waste hauler/)
	assert.match(sale.answer, /does not empty tanks/)
	const pumping = visible.find((faq) => /include pumping/i.test(faq.question))
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const design = visible.find((faq) =>
		/replace the engineer/i.test(faq.question),
	)
	assert.ok(design)
	assert.match(design.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(sale.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"RuralRealEstateSales",
		"OWTSNewDevelopment",
		"PumperTruckCompanies",
		"how-care-your-septic-system",
		"felton/septic-tank-inspection-and-assessment",
	])
})

test("sewer camera FAQ schema covers towns, tool vs report, permit, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor("sewer-camera-inspection")
	const who = visible.find((faq) =>
		/who does sewer camera inspection/i.test(faq.question),
	)
	assert.ok(who, "camera page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const same = visible.find((faq) =>
		/same as a sewer line inspection/i.test(faq.question),
	)
	assert.ok(same, "camera page should distinguish the tool from the report")
	assert.match(same.answer, /how we see the pipe/)
	const permit = visible.find((faq) =>
		/need a permit to camera a sewer line/i.test(faq.question),
	)
	assert.ok(permit)
	assert.match(permit.answer, /not a pipe replacement/)
	const lists = visible.find((faq) =>
		/city or district inspector lists/i.test(faq.question),
	)
	assert.ok(lists)
	assert.match(lists.answer, /^No\./)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(same.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"City-Sanitary-Sewer-System",
		"Sewer-Lateral-Ordinance",
		"SewerLateralResources",
	])
})

test("tankless water heater FAQ schema covers towns, permit, conversion limits, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"tankless-water-heater-installation",
	)
	const who = visible.find((faq) =>
		/who installs tankless water heaters/i.test(faq.question),
	)
	assert.ok(who, "tankless page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	assert.match(who.answer, /address-specific/)
	const permit = visible.find((faq) =>
		/need a permit to install a tankless water heater/i.test(faq.question),
	)
	assert.ok(permit, "tankless page should answer the permit question")
	assert.match(
		permit.answer,
		/plumbing permit is required to replace a water heater/,
	)
	const every = visible.find((faq) =>
		/can every house convert from a tank to tankless/i.test(faq.question),
	)
	assert.ok(every, "tankless page should say not every house converts")
	assert.match(every.answer, /^No\./)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"measure_guide_tanklesswh",
		"Water-Hardness",
		"MaintenanceofanOWTS",
	])
})

test("leach field FAQ schema covers towns, permit, not-design, not-pumping, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"septic-tank-leach-field-repair-and-replacement",
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /engineer/)
	assert.match(intro, /does not pump tanks/)
	const who = visible.find((faq) =>
		/who repairs leach fields/i.test(faq.question),
	)
	assert.ok(who, "leach field page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /from your engineer/)
	assert.match(who.answer, /does not pump tanks/)
	const permit = visible.find((faq) =>
		/need a permit to repair or replace a leach field/i.test(faq.question),
	)
	assert.ok(permit, "leach field page should answer the permit question")
	assert.match(permit.answer, /sewage disposal permit/)
	const design = visible.find((faq) =>
		/design the new field/i.test(faq.question),
	)
	assert.ok(design)
	assert.match(design.answer, /^No\./)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"OWTSRepairUpgrades",
		"OWTSNewDevelopment",
		"MaintenanceofanOWTS",
		"RuralRealEstateSales",
		"how-care-your-septic-system",
		"PumperTruckCompanies",
	])
})

test("shower repair FAQ schema covers towns, permit, head-only, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"shower-installation-and-repair",
	)
	const who = visible.find((faq) =>
		/who does shower repair/i.test(faq.question),
	)
	assert.ok(who, "shower page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to repair or replace a shower/i.test(faq.question),
	)
	assert.ok(permit, "shower page should answer the permit question")
	assert.match(permit.answer, /fixture leak repair/)
	const head = visible.find((faq) =>
		/replace just the shower head/i.test(faq.question),
	)
	assert.ok(head)
	assert.match(head.answer, /^Yes/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"fix-leak-week",
		"Water-Hardness",
		"how-care-your-septic-system",
	])
})

test("fixture installation FAQ schema covers towns, permit, supply-or-install, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor("fixture-installation")
	const who = visible.find((faq) =>
		/who installs plumbing fixtures/i.test(faq.question),
	)
	assert.ok(who, "fixture page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to install a plumbing fixture/i.test(faq.question),
	)
	assert.ok(permit, "fixture page should answer the permit question")
	assert.match(permit.answer, /when a fixture is installed/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"fix-leak-week",
		"residential-toilets",
		"how-care-your-septic-system",
	])
})

test("sump pump FAQ schema covers towns, permit, not-pumping, discharge, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor("sump-pump-installation")
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /does not pump tanks/)
	const who = visible.find((faq) =>
		/who installs sump pumps/i.test(faq.question),
	)
	assert.ok(who, "sump page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to install a sump pump/i.test(faq.question),
	)
	assert.ok(permit, "sump page should answer the permit question")
	assert.match(permit.answer, /drainage piping is installed/)
	const pumping = visible.find((faq) =>
		/is this septic pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump septic tanks/)
	const field = visible.find((faq) =>
		/sump discharge onto the leach field/i.test(faq.question),
	)
	assert.ok(field)
	assert.match(field.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"how-care-your-septic-system",
		"MaintenanceofanOWTS",
	])
})

test("garbage disposal FAQ schema covers towns, permit, septic, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"garbage-disposal-installation",
	)
	const who = visible.find((faq) =>
		/who installs garbage disposals/i.test(faq.question),
	)
	assert.ok(who, "disposal page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to install a garbage disposal/i.test(faq.question),
	)
	assert.ok(permit, "disposal page should answer the permit question")
	assert.match(permit.answer, /fixture work/)
	const septic = visible.find((faq) =>
		/home on septic have a garbage disposal/i.test(faq.question),
	)
	assert.ok(septic)
	assert.match(septic.answer, /does not pump tanks/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"MaintenanceofanOWTS",
		"Env-ThinkBeforeYouFlush",
		"Env-FOG-Fats-Oil-Grease",
		"how-care-your-septic-system",
	])
})

test("commercial drain FAQ schema covers towns, permit, FOG, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"commercial-drain-cleaning",
	)
	const who = visible.find((faq) =>
		/who does commercial drain cleaning/i.test(faq.question),
	)
	assert.ok(who, "commercial drain page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to clear a commercial drain/i.test(faq.question),
	)
	assert.ok(permit, "commercial drain page should answer the permit question")
	assert.match(permit.answer, /not a pipe replacement/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"Env-FOG-Fats-Oil-Grease",
		"Env-ThinkBeforeYouFlush",
		"sanitary-sewer-overflow",
	])
})

test("grease trap FAQ schema covers towns, permit, not-pumping, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor("grease-trap-cleaning")
	const who = visible.find((faq) =>
		/who cleans grease traps/i.test(faq.question),
	)
	assert.ok(who, "grease trap page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to clean a grease trap/i.test(faq.question),
	)
	assert.ok(permit, "grease trap page should answer the permit question")
	assert.match(permit.answer, /not a pipe replacement/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	assert.match(pumping.answer, /does not pump tanks/)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"Env-FOG-Fats-Oil-Grease",
		"how-care-your-septic-system",
	])
})

test("water filtration FAQ schema covers towns, permit, no water test, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"water-filtration-system-installation",
	)
	const who = visible.find((faq) =>
		/who installs water filtration systems/i.test(faq.question),
	)
	assert.ok(who, "filtration page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to install a water filter/i.test(faq.question),
	)
	assert.ok(permit, "filtration page should answer the permit question")
	assert.match(permit.answer, /treating equipment is installed/)
	const testWater = visible.find((faq) =>
		/test my water before installing a filter/i.test(faq.question),
	)
	assert.ok(testWater)
	assert.match(testWater.answer, /^No\./)
	assert.match(testWater.answer, /does not test water/)
	const discharge = visible.find((faq) =>
		/filter discharge go to my septic system/i.test(faq.question),
	)
	assert.ok(discharge)
	assert.match(discharge.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"epa.gov/ccr",
		"Water-Hardness",
		"OWTSRepairUpgrades",
	])
})

test("backflow testing FAQ schema covers towns, permit, water system, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"backflow-prevention-testing",
	)
	const who = visible.find((faq) =>
		/who tests backflow prevention assemblies/i.test(faq.question),
	)
	assert.ok(who, "backflow page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	assert.doesNotMatch(who.answer, /certified/i)
	const permit = visible.find((faq) =>
		/need a permit to test a backflow assembly/i.test(faq.question),
	)
	assert.ok(permit, "backflow page should answer the permit question")
	assert.match(permit.answer, /not a pipe replacement/)
	const whose = visible.find((faq) =>
		/who decides if my test results count/i.test(faq.question),
	)
	assert.ok(whose)
	assert.match(whose.answer, /water system/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"cross-connection-control-policy-handbook",
		"Backflow%20Prevention%20Device%20Testers",
		"Archive/ViewFile/Item/141",
	])
})

test("septic upgrade FAQ schema covers towns, permit, engineer, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor(
		"septic-tank-system-upgrades",
	)
	const intro = service.body.split(/^## /m)[0] ?? ""
	assert.match(intro, /does not pump tanks/)
	assert.match(intro, /engineer/)
	const who = visible.find((faq) =>
		/who installs septic system upgrades/i.test(faq.question),
	)
	assert.ok(who, "upgrade page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	assert.match(who.answer, /does not pump tanks/)
	const permit = visible.find((faq) =>
		/need a permit to upgrade a septic system/i.test(faq.question),
	)
	assert.ok(permit, "upgrade page should answer the permit question")
	assert.match(permit.answer, /sewage disposal permit/)
	const design = visible.find((faq) =>
		/who designs the upgrade/i.test(faq.question),
	)
	assert.ok(design)
	assert.match(design.answer, /does not replace the engineer/)
	const pumping = visible.find((faq) =>
		/include tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"OWTSRepairUpgrades",
		"QualifiedProfessionals",
		"MaintenanceofanOWTS",
	])
})

test("drain line inspection FAQ schema covers towns, permit, page split, and quote", () => {
	const { service, visible, schema } = visibleFaqsFor("drain-line-inspection")
	const who = visible.find((faq) =>
		/who does drain line inspections/i.test(faq.question),
	)
	assert.ok(who, "drain line page should say who does the work")
	assert.match(who.answer, /1087260/)
	assert.match(who.answer, /selected nearby foothill/)
	const permit = visible.find((faq) =>
		/need a permit to camera a drain line/i.test(faq.question),
	)
	assert.ok(permit, "drain line page should answer the permit question")
	assert.match(permit.answer, /not a pipe replacement/)
	const split = visible.find((faq) =>
		/same as a sewer camera inspection/i.test(faq.question),
	)
	assert.ok(split)
	assert.match(split.answer, /^No\./)
	assert.match(split.answer, /building sewer/)
	const pumping = visible.find((faq) =>
		/septic tank pumping/i.test(faq.question),
	)
	assert.ok(pumping)
	assert.match(pumping.answer, /^No\./)
	const quote = visible.find((faq) => /quote/i.test(faq.question))
	assert.ok(quote)
	assert.match(quote.answer, /Quotes are free\. Flat-rate pricing/)
	const names = schema.mainEntity.map((entry) => entry.name)
	assert.ok(names.includes(who.question), names.join(" | "))
	assert.ok(names.includes(permit.question), names.join(" | "))
	assert.ok(
		visible.length >= 7,
		`expected a full FAQ set, got ${visible.length}`,
	)
	assertRefreshedServiceGuards(service, [
		"When is a Plumbing Permit Required",
		"Env-ThinkBeforeYouFlush",
		"sanitary-sewer-overflow",
	])
})

test("FAQ answers are clean text without links, markup or closing call prompts", () => {
	const problems: string[] = []
	for (const service of services) {
		for (const section of faqSectionsFor(service.body)) {
			for (const faq of section.faqs) {
				assert.ok(
					faq.question.endsWith("?"),
					`${service.slug}: ${faq.question}`,
				)
				if (/tel:|\]\(|\*\*|#|\\-|^A:|^Q:/.test(faq.answer))
					problems.push(`${service.slug}: ${faq.answer.slice(0, 80)}`)
				if (
					/^(?:Choosing|Choose|Trust|Ready|For reliable|Contact us today)\b/.test(
						faq.answer,
					)
				)
					problems.push(`${service.slug}: closing copy in answer`)
			}
		}
	}
	assert.deepEqual(problems, [])
})

test("FAQ parser reads every format used in service Markdown", () => {
	const bold = extractServiceFaqs(
		"**Can I do it myself?** Professional work is safer.\n\n**How often?** Once a year.\n\nChoosing Wade's means local help.",
	)
	assert.deepEqual(bold.faqs, [
		{ question: "Can I do it myself?", answer: "Professional work is safer." },
		{ question: "How often?", answer: "Once a year." },
	])
	assert.equal(bold.trailing, "Choosing Wade's means local help.")

	const bullets = extractServiceFaqs(
		"- **How long does it take?** \\- It depends on the [line](/x/).\n- **Is it safe?** Yes, it is safe.",
	)
	assert.deepEqual(bullets.faqs, [
		{ question: "How long does it take?", answer: "It depends on the line." },
		{ question: "Is it safe?", answer: "Yes, it is safe." },
	])

	const qa = extractServiceFaqs(
		"**Q: Can I repair it myself?**\nA: No, call a licensed professional.\n\n**Q: How often?**\n\nA: Every year.",
	)
	assert.deepEqual(qa.faqs, [
		{
			question: "Can I repair it myself?",
			answer: "No, call a licensed professional.",
		},
		{ question: "How often?", answer: "Every year." },
	])

	const headings = extractServiceFaqs(
		"Common questions:\n\n### Why does it smell?\n\nA blockage.\n\nSecond paragraph.\n\n### Is it safe?\n\nYes.\n\nReady to book? [Call us](tel:+18312254344)\n\nProtect Your Home",
	)
	assert.equal(headings.lead, "Common questions:")
	assert.deepEqual(headings.faqs, [
		{ question: "Why does it smell?", answer: "A blockage. Second paragraph." },
		{ question: "Is it safe?", answer: "Yes." },
	])
	assert.equal(
		headings.trailing,
		"Ready to book? [Call us](tel:+18312254344)\n\nProtect Your Home",
	)

	const none = extractServiceFaqs("Just a paragraph about service.")
	assert.deepEqual(none.faqs, [])
	assert.equal(none.lead, "Just a paragraph about service.")
})

test("FAQPage schema repeats only visible pairs and skips held claims", () => {
	let pages = 0
	for (const service of services) {
		const visible = faqSectionsFor(service.body).flatMap((s) => s.faqs)
		const schema = serviceFaqJsonLd(visible)
		if (!schema) continue
		pages++
		assert.equal(schema["@type"], "FAQPage")
		for (const entry of schema.mainEntity) {
			const match = visible.find((faq) => faq.question === entry.name)
			assert.ok(match, `${service.slug}: ${entry.name} is not on the page`)
			assert.equal(entry.acceptedAnswer.text, match.answer)
			assert.doesNotMatch(
				`${entry.name} ${entry.acceptedAnswer.text}`,
				heldFaqClaim,
			)
		}
	}
	assert.ok(pages >= 40, `expected FAQPage on most services, got ${pages}`)
	assert.equal(serviceFaqJsonLd([]), null)
	assert.equal(
		serviceFaqJsonLd([
			{
				question: "Do you offer guarantees?",
				answer: "Yes, a satisfaction guarantee.",
			},
		]),
		null,
	)
	const officeHours = {
		question: "What are your hours?",
		answer:
			"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or request a free quote.",
	}
	assert.equal(
		serviceFaqJsonLd([officeHours])?.mainEntity[0]?.acceptedAnswer.text,
		officeHours.answer,
	)
})

test("FAQ schema does not promote unresolved timing claims or septic pumping", () => {
	for (const answer of [
		"Installation typically takes a few hours.",
		"Our team will provide prompt service.",
		"Contact us for immediate assistance.",
		"We offer septic pumping.",
		"Our crew is certified.",
	]) {
		assert.equal(
			serviceFaqJsonLd([{ question: "How can you help?", answer }]),
			null,
		)
	}
	const approved = {
		question: "How do I request a quote?",
		answer: "Call 831.225.4344 for a free quote.",
	}
	const schema = serviceFaqJsonLd([
		approved,
		{ question: "How soon?", answer: "Within a few hours." },
	])
	assert.equal(schema?.mainEntity.length, 1)
	assert.equal(schema?.mainEntity[0]?.acceptedAnswer.text, approved.answer)
})

test("FAQ schema keeps confirmed license copy and not-pumping answers", () => {
	const license = {
		question: "Does Wade's design the septic system?",
		answer:
			"No. Perc tests and design come from your engineer or a licensed designer. Wade's installs to the permitted plan.",
	}
	const notPumping = {
		question: "Does Wade's pump septic tanks?",
		answer:
			"No. Wade's does not pump tanks. For routine pumping, contact a septic pumping company.",
	}
	const schema = serviceFaqJsonLd([
		license,
		notPumping,
		{
			question: "Do you pump tanks?",
			answer: "We offer septic pumping.",
		},
	])
	assert.equal(schema?.mainEntity.length, 2)
	assert.equal(schema?.mainEntity[0]?.name, license.question)
	assert.equal(schema?.mainEntity[1]?.name, notPumping.question)
})

test("Service schema can sit on a post URL instead of /service-offerings", () => {
	const schema = serviceJsonLd(
		documentFor("santa-cruz-septic-inspection-at-sale"),
		{
			pathname: "/santa-cruz-septic-inspection-at-sale",
			serviceType: "Septic inspection",
		},
	)
	assert.equal(
		schema.url,
		`${siteConfig.url}/santa-cruz-septic-inspection-at-sale`,
	)
	assert.equal(schema.serviceType, "Septic inspection")
	assert.equal(
		schema["@id"],
		`${siteConfig.url}/santa-cruz-septic-inspection-at-sale#service`,
	)
})

test("Service schema books through the business phone, hours and contact page", () => {
	const schema = serviceJsonLd(documentFor("drain-cleaning"))
	const url = `${siteConfig.url}/service-offerings/drain-cleaning`
	assert.equal(schema["@id"], `${url}#service`)
	assert.equal(schema.url, url)
	assert.deepEqual(schema.provider, { "@id": businessId })
	assert.deepEqual(
		schema.hoursAvailable,
		localBusinessJsonLd().openingHoursSpecification[0],
	)
	assert.equal(
		schema.availableChannel.servicePhone.telephone,
		siteConfig.phoneE164,
	)
	assert.deepEqual(
		schema.availableChannel.servicePhone.hoursAvailable,
		schema.hoursAvailable,
	)
	assert.equal(schema.availableChannel.serviceUrl, `${siteConfig.url}/contact`)
	assert.doesNotMatch(JSON.stringify(schema), /offers|price/i)
})

test("Service schema names Santa Cruz County and every mapped town page", () => {
	const schema = serviceJsonLd(documentFor("drain-cleaning"))
	const business = localBusinessJsonLd()
	const areas = schema.areaServed
	assert.deepEqual(areas, serviceAreaRefsJsonLd())
	assert.equal(areas.length, business.areaServed.length)
	assert.equal(areas[0]?.["@id"], santaCruzCountyId)
	assert.equal(
		"name" in business.areaServed[0]! ? business.areaServed[0].name : undefined,
		"Santa Cruz County, California",
	)
	for (const location of serviceAreaLocations) {
		const place = business.areaServed.find(
			(area) => "name" in area && area.name === location.name,
		) as { "@id"?: string; url?: string } | undefined
		assert.ok(place?.["@id"], location.name)
		assert.equal(place.url, `${siteConfig.url}${location.href}`)
		assert.ok(
			areas.some((area) => area["@id"] === place["@id"]),
			location.name,
		)
	}
	assert.ok(
		business.areaServed.some(
			(area) => "name" in area && area.name === "Los Gatos",
		),
		"Los Gatos stays listed as a selected Santa Clara town",
	)
	assert.ok(
		!business.areaServed.some(
			(area) =>
				"name" in area && area.name === "Santa Clara County, California",
		),
		"Santa Clara is never named countywide",
	)
	assert.ok(
		!business.areaServed.some(
			(area) => "name" in area && area.name === "Monterey County, California",
		),
		"Monterey is never named countywide",
	)
	assert.ok(
		business.areaServed.some(
			(area) => "name" in area && area.name === "Las Lomas",
		),
		"Las Lomas stays listed as a selected Monterey town",
	)
	assert.ok(
		!business.areaServed.some(
			(area) => "name" in area && area.name === "Campbell",
		),
		"Campbell is not a served town",
	)
	assert.ok(
		!business.areaServed.some(
			(area) => "name" in area && area.name === "Cupertino",
		),
		"Cupertino is not a served town",
	)
})
