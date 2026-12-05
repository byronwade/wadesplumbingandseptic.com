import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import matter from "gray-matter"

import { AnswerFirst } from "../../components/answer-first"
import { CompactBusinessFacts } from "../../components/business-facts"
import { serviceWorkLabel } from "../../lib/answer-first"
import { cityServicePages, getCityLocation } from "../../lib/city-service-pages"
import { faqs } from "../../lib/home-content"
import {
	assistantIntentFaqs,
	compactFactRows,
	coreServiceSlugs,
	drainCleaningFaq,
	drainCleaningPermitFaq,
	hydroJettingFaq,
	hydroJettingPermitFaq,
	engineeredSepticInstallFaq,
	engineeredSepticWhenNeededFaq,
	leakDetectionFaq,
	leakDetectionPermitFaq,
	pipeRepairFaq,
	pipeRepairPermitFaq,
	septicTankRepairFaq,
	septicTankRepairPermitFaq,
	trenchlessSewerFaq,
	trenchlessSewerPermitFaq,
	waterLineRepairFaq,
	waterLinePermitFaq,
	toiletRepairFaq,
	toiletRepairPermitFaq,
	gasLineRepairFaq,
	gasLinePermitFaq,
	septicInspectionFaq,
	septicInspectionSaleFaq,
	sewerCameraFaq,
	sewerCameraPermitFaq,
	tanklessWaterHeaterFaq,
	tanklessWaterHeaterPermitFaq,
	leachFieldFaq,
	leachFieldPermitFaq,
	showerRepairFaq,
	showerRepairPermitFaq,
	fixtureInstallFaq,
	fixtureInstallPermitFaq,
	sumpPumpFaq,
	sumpPumpPermitFaq,
	garbageDisposalFaq,
	garbageDisposalPermitFaq,
	commercialDrainCleaningFaq,
	commercialDrainCleaningPermitFaq,
	greaseTrapCleaningFaq,
	greaseTrapCleaningPermitFaq,
	waterFiltrationFaq,
	waterFiltrationPermitFaq,
	backflowTestingFaq,
	backflowTestingPermitFaq,
	septicUpgradeFaq,
	septicUpgradePermitFaq,
	drainLineInspectionFaq,
	drainLineInspectionPermitFaq,
	factsFaqs,
	septicDesignVersusInstallFaq,
	septicInstallPermitFaq,
	townAssistantFaqs,
	waterHeaterInstallFaq,
	waterHeaterPermitFaq,
} from "../../lib/public-facts"
import { serviceAreaLocations } from "../../lib/service-areas"
import { siteConfig } from "../../lib/site"
import { townServiceLinks } from "../../lib/town-page-links"

const townDir = path.join("content", "pages", "service-area")
const servicesDir = path.join("content", "services")

test("Quick answer names the license, free quote, phone, and hours", () => {
	const html = renderToStaticMarkup(
		createElement(AnswerFirst, {
			place: siteConfig.serviceArea,
			work: "plumbing and septic service",
		}),
	)
	assert.ok(html.includes("Quick answer"), html)
	assert.ok(html.includes("Wade"), html)
	assert.ok(html.includes("Plumbing"), html)
	assert.ok(html.includes("Quotes are free"), html)
	assert.ok(html.includes(siteConfig.phone), html)
	assert.ok(html.includes(siteConfig.licenses), html)
	assert.ok(html.includes("1087260"), html)
	assert.doesNotMatch(html, /Satisfaction guaranteed|Since 2005|Fast response/)
	assert.doesNotMatch(html, /24\/7|emergency/i)
})

test("at-a-glance facts include the confirmed CSLB license", () => {
	const license = compactFactRows().find((row) => row.term === "License")
	assert.equal(license?.detail, siteConfig.licenses)
	const html = renderToStaticMarkup(createElement(CompactBusinessFacts))
	assert.ok(html.includes("1087260"), html)
	assert.ok(html.includes("C-36"), html)
	assert.ok(html.includes("C-42"), html)
})

test("assistant questions match how people ask ChatGPT and Perplexity", () => {
	const county = assistantIntentFaqs({ place: "Santa Cruz County" })
	assert.equal(
		county[0]?.question,
		"Who is a licensed plumber in Santa Cruz County?",
	)
	assert.equal(
		county[1]?.question,
		"Who installs septic systems in Santa Cruz County?",
	)
	for (const faq of county) {
		assert.ok(faq.answer.includes(siteConfig.name), faq.answer)
		assert.ok(faq.answer.includes("1087260"), faq.answer)
		assert.ok(faq.answer.includes("Quotes are free"), faq.answer)
		assert.ok(faq.answer.includes(siteConfig.phone), faq.answer)
		assert.doesNotMatch(faq.question, /\bbest\b|\btop plumber\b|#1/i)
		assert.doesNotMatch(faq.answer, /\bbest plumber\b|\bthe only\b/i)
	}

	assert.equal(faqs[0]?.question, county[0]?.question)
	assert.equal(factsFaqs()[0]?.question, county[0]?.question)
	assert.match(faqs[1]!.answer, /not tank pumping/)
})

test("home and facts answer the septic permit and designer questions assistants ask", () => {
	const permit = septicInstallPermitFaq()
	const designer = septicDesignVersusInstallFaq()
	assert.equal(
		permit.question,
		"Do I need a permit to install a septic system in Santa Cruz County?",
	)
	assert.match(permit.answer, /sewage disposal permit/)
	assert.match(permit.answer, /does not pump tanks/)
	assert.ok(permit.answer.includes(siteConfig.phone), permit.answer)
	assert.ok(permit.answer.includes(siteConfig.email), permit.answer)
	assert.match(designer.answer, /registered civil engineer/)
	assert.ok(designer.answer.includes("1087260"), designer.answer)
	assert.match(designer.answer, /does not replace the engineer/)
	assert.doesNotMatch(permit.answer, /\$\d|50,000/)
	assert.doesNotMatch(designer.answer, /\$\d/)

	assert.equal(faqs[2]?.question, permit.question)
	assert.equal(faqs[3]?.question, designer.question)
	assert.equal(factsFaqs()[2]?.question, permit.question)
	assert.equal(factsFaqs()[3]?.question, designer.question)
})

test("home and facts answer who installs water heaters and whether a permit is required", () => {
	const installer = waterHeaterInstallFaq()
	const permit = waterHeaterPermitFaq()
	assert.equal(
		installer.question,
		"Who installs water heaters in Santa Cruz County?",
	)
	assert.match(installer.answer, /tank and tankless/)
	assert.ok(installer.answer.includes("1087260"), installer.answer)
	assert.ok(installer.answer.includes(siteConfig.phone), installer.answer)
	assert.match(
		permit.answer,
		/plumbing permit is required to replace a water heater/,
	)
	assert.doesNotMatch(permit.answer, /24\/7|same-day|Satisfaction guaranteed/)
	assert.equal(faqs[4]?.question, installer.question)
	assert.equal(faqs[5]?.question, permit.question)
	assert.equal(factsFaqs()[4]?.question, installer.question)
	assert.equal(factsFaqs()[5]?.question, permit.question)
})

test("home and facts answer who does drain cleaning and whether a clog needs a permit", () => {
	const cleaner = drainCleaningFaq()
	const permit = drainCleaningPermitFaq()
	assert.equal(
		cleaner.question,
		"Who does drain cleaning in Santa Cruz County?",
	)
	assert.match(cleaner.answer, /slow sinks, tubs, toilets, and main lines/)
	assert.ok(cleaner.answer.includes("1087260"), cleaner.answer)
	assert.ok(cleaner.answer.includes(siteConfig.phone), cleaner.answer)
	assert.match(permit.answer, /not a pipe replacement/)
	assert.match(permit.answer, /drainage piping is installed/)
	assert.doesNotMatch(permit.answer, /24\/7|same-day|Satisfaction guaranteed/)
	assert.equal(faqs[6]?.question, cleaner.question)
	assert.equal(faqs[7]?.question, permit.question)
	assert.equal(factsFaqs()[6]?.question, cleaner.question)
	assert.equal(factsFaqs()[7]?.question, permit.question)
})

test("home and facts answer who does hydro jetting and whether jetting needs a permit", () => {
	const jetter = hydroJettingFaq()
	const permit = hydroJettingPermitFaq()
	assert.equal(jetter.question, "Who does hydro jetting in Santa Cruz County?")
	assert.match(jetter.answer, /hydro jets drain and sewer lines/)
	assert.ok(jetter.answer.includes("1087260"), jetter.answer)
	assert.ok(jetter.answer.includes(siteConfig.phone), jetter.answer)
	assert.match(permit.answer, /not a pipe replacement/)
	assert.match(permit.answer, /drainage piping is installed/)
	assert.doesNotMatch(permit.answer, /24\/7|same-day|Satisfaction guaranteed/)
	assert.equal(faqs[8]?.question, jetter.question)
	assert.equal(faqs[9]?.question, permit.question)
	assert.equal(factsFaqs()[8]?.question, jetter.question)
	assert.equal(factsFaqs()[9]?.question, permit.question)
})

test("home and facts answer who does leak detection and whether a leak needs a permit", () => {
	const locator = leakDetectionFaq()
	const permit = leakDetectionPermitFaq()
	assert.equal(
		locator.question,
		"Who does leak detection in Santa Cruz County?",
	)
	assert.match(locator.answer, /hidden plumbing leaks/)
	assert.ok(locator.answer.includes("1087260"), locator.answer)
	assert.ok(locator.answer.includes(siteConfig.phone), locator.answer)
	assert.match(permit.answer, /locating work, not a pipe replacement/)
	assert.match(permit.answer, /does not replace or rearrange/)
	assert.doesNotMatch(permit.answer, /24\/7|same-day|Satisfaction guaranteed/)
	assert.equal(faqs[10]?.question, locator.question)
	assert.equal(faqs[11]?.question, permit.question)
	assert.equal(factsFaqs()[10]?.question, locator.question)
	assert.equal(factsFaqs()[11]?.question, permit.question)
})

test("home and facts answer who does pipe repair and whether a replacement needs a permit", () => {
	const repair = pipeRepairFaq()
	const permit = pipeRepairPermitFaq()
	assert.equal(
		repair.question,
		"Who does pipe repair and replacement in Santa Cruz County?",
	)
	assert.match(repair.answer, /repairs failed pipe sections and repipes/)
	assert.ok(repair.answer.includes("1087260"), repair.answer)
	assert.ok(repair.answer.includes(siteConfig.phone), repair.answer)
	assert.match(permit.answer, /does not replace or rearrange/)
	assert.match(permit.answer, /whole-house repipe needs a permit/)
	assert.doesNotMatch(permit.answer, /24\/7|same-day|Satisfaction guaranteed/)
	assert.equal(faqs[12]?.question, repair.question)
	assert.equal(faqs[13]?.question, permit.question)
	assert.equal(factsFaqs()[12]?.question, repair.question)
	assert.equal(factsFaqs()[13]?.question, permit.question)
})

test("home and facts answer who installs engineered septic and when it is needed", () => {
	const installer = engineeredSepticInstallFaq()
	const whenNeeded = engineeredSepticWhenNeededFaq()
	assert.equal(
		installer.question,
		"Who installs engineered septic systems in Santa Cruz County?",
	)
	assert.match(installer.answer, /enhanced or alternative/)
	assert.match(installer.answer, /with your engineer/)
	assert.ok(installer.answer.includes("1087260"), installer.answer)
	assert.ok(installer.answer.includes(siteConfig.phone), installer.answer)
	assert.match(installer.answer, /does not pump tanks/)
	assert.match(whenNeeded.answer, /cannot meet county standards/)
	assert.match(whenNeeded.answer, /enhanced treatment or alternative dispersal/)
	assert.doesNotMatch(
		whenNeeded.answer,
		/24\/7|same-day|Satisfaction guaranteed/,
	)
	assert.equal(faqs[14]?.question, installer.question)
	assert.equal(faqs[15]?.question, whenNeeded.question)
	assert.equal(factsFaqs()[14]?.question, installer.question)
	assert.equal(factsFaqs()[15]?.question, whenNeeded.question)
})

test("home and facts answer who repairs septic tanks and whether a permit is required", () => {
	const repair = septicTankRepairFaq()
	const permit = septicTankRepairPermitFaq()
	assert.equal(
		repair.question,
		"Who repairs and replaces septic tanks in Santa Cruz County?",
	)
	assert.match(repair.answer, /repairs and replaces septic tanks/)
	assert.ok(repair.answer.includes("1087260"), repair.answer)
	assert.ok(repair.answer.includes(siteConfig.phone), repair.answer)
	assert.match(repair.answer, /does not pump tanks/)
	assert.match(permit.answer, /sewage disposal permit/)
	assert.match(permit.answer, /minor maintenance/)
	assert.doesNotMatch(permit.answer, /24\/7|same-day|Satisfaction guaranteed/)
	assert.equal(faqs[16]?.question, repair.question)
	assert.equal(faqs[17]?.question, permit.question)
	assert.equal(factsFaqs()[16]?.question, repair.question)
	assert.equal(factsFaqs()[17]?.question, permit.question)
})

test("home and facts answer who does trenchless, water line, toilet, gas, septic inspection, and camera work", () => {
	const pairs: Array<[ReturnType<typeof trenchlessSewerFaq>, number]> = [
		[trenchlessSewerFaq(), 18],
		[trenchlessSewerPermitFaq(), 19],
		[waterLineRepairFaq(), 20],
		[waterLinePermitFaq(), 21],
		[toiletRepairFaq(), 22],
		[toiletRepairPermitFaq(), 23],
		[gasLineRepairFaq(), 24],
		[gasLinePermitFaq(), 25],
		[septicInspectionFaq(), 26],
		[septicInspectionSaleFaq(), 27],
		[sewerCameraFaq(), 28],
		[sewerCameraPermitFaq(), 29],
	]
	for (const [faq, index] of pairs) {
		assert.ok(
			faq.answer.includes("1087260") ||
				/permit|pumping report/i.test(faq.question),
			faq.question,
		)
		assert.ok(faq.answer.includes(siteConfig.phone), faq.answer)
		assert.doesNotMatch(faq.answer, /24\/7|same-day|Satisfaction guaranteed/)
		assert.equal(faqs[index]?.question, faq.question, faq.question)
		assert.equal(factsFaqs()[index]?.question, faq.question, faq.question)
	}
	assert.match(trenchlessSewerFaq().answer, /pipe bursting or lining/)
	assert.match(
		trenchlessSewerPermitFaq().answer,
		/drainage piping is installed/,
	)
	assert.match(waterLineRepairFaq().answer, /meter or well/)
	assert.match(
		waterLinePermitFaq().answer,
		/Replacing the service line needs a permit/,
	)
	assert.match(
		toiletRepairFaq().answer,
		/running, leaking, and clogged toilets/,
	)
	assert.match(toiletRepairPermitFaq().answer, /fixture replacement/)
	assert.match(gasLineRepairFaq().answer, /call 911/)
	assert.match(gasLinePermitFaq().answer, /gas piping is installed/)
	assert.match(septicInspectionFaq().answer, /does not pump tanks/)
	assert.match(septicInspectionFaq().answer, /with your engineer/)
	assert.match(
		septicInspectionSaleFaq().answer,
		/registered liquid waste hauler/,
	)
	assert.match(sewerCameraFaq().answer, /cameras building sewers/)
	assert.match(sewerCameraPermitFaq().answer, /not a pipe replacement/)
})

test("home and facts answer tankless, leach field, shower, fixture, sump, and disposal questions", () => {
	const pairs: Array<[ReturnType<typeof tanklessWaterHeaterFaq>, number]> = [
		[tanklessWaterHeaterFaq(), 30],
		[tanklessWaterHeaterPermitFaq(), 31],
		[leachFieldFaq(), 32],
		[leachFieldPermitFaq(), 33],
		[showerRepairFaq(), 34],
		[showerRepairPermitFaq(), 35],
		[fixtureInstallFaq(), 36],
		[fixtureInstallPermitFaq(), 37],
		[sumpPumpFaq(), 38],
		[sumpPumpPermitFaq(), 39],
		[garbageDisposalFaq(), 40],
		[garbageDisposalPermitFaq(), 41],
	]
	for (const [faq, index] of pairs) {
		assert.ok(
			faq.answer.includes("1087260") || /permit/i.test(faq.question),
			faq.question,
		)
		assert.ok(faq.answer.includes(siteConfig.phone), faq.answer)
		assert.doesNotMatch(faq.answer, /24\/7|same-day|Satisfaction guaranteed/)
		assert.equal(faqs[index]?.question, faq.question, faq.question)
		assert.equal(factsFaqs()[index]?.question, faq.question, faq.question)
	}
	assert.match(
		tanklessWaterHeaterFaq().answer,
		/installs tankless water heaters/,
	)
	assert.match(
		tanklessWaterHeaterPermitFaq().answer,
		/plumbing permit is required to replace a water heater/,
	)
	assert.match(leachFieldFaq().answer, /does not pump tanks/)
	assert.match(leachFieldPermitFaq().answer, /sewage disposal permit/)
	assert.match(showerRepairFaq().answer, /repairs and installs showers/)
	assert.match(showerRepairPermitFaq().answer, /fixture leak repair/)
	assert.match(fixtureInstallFaq().answer, /sinks, faucets, toilets/)
	assert.match(fixtureInstallPermitFaq().answer, /when a fixture is installed/)
	assert.match(sumpPumpFaq().answer, /groundwater sump pumps/)
	assert.match(sumpPumpPermitFaq().answer, /drainage piping is installed/)
	assert.match(garbageDisposalFaq().answer, /garbage disposals/)
	assert.match(garbageDisposalPermitFaq().answer, /fixture work/)
})

test("home and facts answer commercial drain, grease trap, filtration, backflow, upgrade, and drain camera questions", () => {
	const pairs: Array<[ReturnType<typeof commercialDrainCleaningFaq>, number]> =
		[
			[commercialDrainCleaningFaq(), 42],
			[commercialDrainCleaningPermitFaq(), 43],
			[greaseTrapCleaningFaq(), 44],
			[greaseTrapCleaningPermitFaq(), 45],
			[waterFiltrationFaq(), 46],
			[waterFiltrationPermitFaq(), 47],
			[backflowTestingFaq(), 48],
			[backflowTestingPermitFaq(), 49],
			[septicUpgradeFaq(), 50],
			[septicUpgradePermitFaq(), 51],
			[drainLineInspectionFaq(), 52],
			[drainLineInspectionPermitFaq(), 53],
		]
	for (const [faq, index] of pairs) {
		assert.ok(
			faq.answer.includes("1087260") || /permit/i.test(faq.question),
			faq.question,
		)
		assert.ok(faq.answer.includes(siteConfig.phone), faq.answer)
		assert.doesNotMatch(faq.answer, /24\/7|same-day|Satisfaction guaranteed/)
		assert.equal(faqs[index]?.question, faq.question, faq.question)
		assert.equal(factsFaqs()[index]?.question, faq.question, faq.question)
	}
	assert.match(commercialDrainCleaningFaq().answer, /cleans commercial drains/)
	assert.match(
		commercialDrainCleaningPermitFaq().answer,
		/not a pipe replacement/,
	)
	assert.match(greaseTrapCleaningFaq().answer, /FOG interceptors/)
	assert.match(greaseTrapCleaningPermitFaq().answer, /not a pipe replacement/)
	assert.match(waterFiltrationFaq().answer, /water filters/)
	assert.match(
		waterFiltrationPermitFaq().answer,
		/treating equipment is installed/,
	)
	assert.match(
		backflowTestingFaq().answer,
		/tests backflow prevention assemblies/,
	)
	assert.match(backflowTestingPermitFaq().answer, /not a pipe replacement/)
	assert.match(septicUpgradeFaq().answer, /does not pump tanks/)
	assert.match(septicUpgradePermitFaq().answer, /sewage disposal permit/)
	assert.match(drainLineInspectionFaq().answer, /interior drain lines/)
	assert.match(drainLineInspectionPermitFaq().answer, /not a pipe replacement/)
})

test("homepage water heater FAQ matches DOE storage and tankless lifespan", () => {
	const faq = faqs.find((item) =>
		/water heater typically last/i.test(item.question),
	)
	assert.ok(faq, "homepage should answer how long a water heater lasts")
	assert.match(faq.answer, /10 to 15 years/)
	assert.match(faq.answer, /more than 20 years/)
	assert.match(faq.answer, /Department of Energy/)
	assert.doesNotMatch(faq.answer, /8 to 12|15 to 20/)
})

test("foothill town assistant answers require an address", () => {
	for (const slug of ["los-gatos", "saratoga"]) {
		const location = serviceAreaLocations.find((item) => item.slug === slug)
		assert.ok(location, slug)
		const [plumber, installer, hours, quote] = townAssistantFaqs(location!)
		assert.match(plumber!.answer, /selected addresses/)
		assert.match(plumber!.answer, /not full-town coverage/)
		assert.match(installer!.answer, /not tank pumping/)
		assert.ok(installer!.answer.includes("1087260"), installer!.answer)
		assert.match(hours!.question, /office hours/)
		assert.ok(hours!.answer.includes(siteConfig.hours), hours!.answer)
		assert.match(quote!.question, /free quote/)
		assert.match(quote!.answer, /Quotes are free/)
		assert.doesNotMatch(quote!.answer, /Satisfaction guaranteed|Since 2005/)
	}
})

test("city-service titles match the canonical service short name", () => {
	for (const page of cityServicePages) {
		const file = path.join(servicesDir, `${page.serviceSlug}.md`)
		const { data } = matter(fs.readFileSync(file, "utf8"))
		assert.equal(typeof data.title, "string", page.serviceSlug)
		assert.equal(
			page.serviceTitle,
			serviceWorkLabel(String(data.title)),
			`${page.citySlug}/${page.serviceSlug}`,
		)
		const location = getCityLocation(page.citySlug)
		assert.ok(location, page.citySlug)
	}
})

test("core service chips include conventional septic installation", () => {
	assert.ok(coreServiceSlugs.includes("septic-system-installation"))
	const hrefs = townServiceLinks().map((item) => item.href)
	assert.ok(hrefs.includes("/service-offerings/septic-system-installation"))
	assert.ok(
		hrefs.includes("/service-offerings/engineered-septic-system-installation"),
	)
})

test("every town hub names septic system installation in markdown", () => {
	const files = fs.readdirSync(townDir).filter((name) => name.endsWith(".md"))
	assert.equal(files.length, serviceAreaLocations.length)
	for (const file of files) {
		const body = fs
			.readFileSync(path.join(townDir, file), "utf8")
			.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
		assert.ok(
			body.includes("/service-offerings/septic-system-installation") ||
				body.includes(
					"/service-offerings/engineered-septic-system-installation",
				),
			`${file} needs a septic installation link`,
		)
	}

	for (const slug of [
		"freedom",
		"interlaken",
		"las-lomas",
		"pasatiempo",
		"los-gatos",
		"saratoga",
	]) {
		const body = fs.readFileSync(
			path.join(townDir, `${slug}-ca-plumbing-septic-services.md`),
			"utf8",
		)
		assert.ok(
			body.includes("/service-offerings/septic-system-installation"),
			slug,
		)
	}
})
