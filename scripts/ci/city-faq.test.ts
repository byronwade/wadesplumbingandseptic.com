import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import { splitContentBands } from "../../lib/content-conversion"
import { extractFaqPairs, heldFaqClaim } from "../../lib/seo"
import { businessFactIssues } from "./business-facts"

const dir = path.join("content", "pages", "service-area")
const files = fs.readdirSync(dir).filter((name) => name.endsWith(".md"))

const coreServiceHrefs = [
	"/service-offerings/drain-cleaning",
	"/service-offerings/hydro-jetting",
	"/service-offerings/leak-detection",
	"/service-offerings/pipe-repair-and-replacement",
	"/service-offerings/water-heater-installation",
	"/service-offerings/septic-system-installation",
	"/service-offerings/engineered-septic-system-installation",
	"/service-offerings/septic-tank-repair-and-replacement",
] as const

// Town hubs refreshed to the service-page local-SEO bar. Remaining hubs keep
// the lighter FAQ floor (3) from the earlier town pass.
const deepTowns = [
	{
		file: "santa-cruz-ca-plumbing-septic-services.md",
		unique:
			"Remaining septic parcels inside and around the city still use Santa Cruz County Environmental Health",
		sources: [
			"santacruzca.gov/Government/City-Departments/Community-Development/Building-Safety",
			"santacruzca.gov/Government/City-Departments/Water-Department",
			"City-Sanitary-Sewer-System",
		],
	},
	{
		file: "watsonville-ca-plumbing-septic-services.md",
		unique:
			"Rural and ag-adjacent parcels outside city sewer use the Santa Cruz County Environmental Health septic program",
		sources: [
			"watsonville.gov/150/Building-Division",
			"watsonville.gov/714/Water-Division",
			"watsonville.gov/816/Sewer",
		],
	},
	{
		file: "scotts-valley-ca-plumbing-septic-services.md",
		unique:
			"Hillside lots on the city edge that stay on septic are permitted through the Santa Cruz County Environmental Health septic program",
		sources: ["scottsvalley.gov/208/Building-Department", "svwd.org/About"],
	},
	{
		file: "aptos-ca-plumbing-septic-services.md",
		unique: "including hillside and Larkin Valley parcels",
		sources: [
			"soquelcreekwater.org/242/Facts-Figures-Maps",
			"soquelcreekwater.org/238/Water-Hardness",
		],
	},
	{
		file: "capitola-ca-plumbing-septic-services.md",
		unique:
			"A few remaining parcels on the city edge still use onsite wastewater",
		sources: ["cityofcapitola.gov/355/Building-Permit-and-Applications"],
	},
	{
		file: "live-oak-ca-plumbing-septic-services.md",
		unique:
			"Unincorporated Live Oak parcels that stayed on septic keep using onsite wastewater until the owner connects",
		sources: [
			"GP_AppL_%20PublicServiceProviders_FINAL.pdf",
			"soquelcreekwater.org/242/Facts-Figures-Maps",
		],
	},
	{
		file: "soquel-ca-plumbing-septic-services.md",
		unique:
			"Creek-side and mountain-edge parcels, even when the village feels suburban",
		sources: ["soquelcreekwater.org/242/Facts-Figures-Maps"],
	},
	{
		file: "felton-ca-plumbing-septic-services.md",
		unique: "Felton river-corridor and Graham Hill Road lots",
		sources: [
			"slvwd.com/169/About-Us",
			"DocumentCenter/View/3180/CCR-2025",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "ben-lomond-ca-plumbing-septic-services.md",
		unique: "Shaded canyon lots above Highway 9",
		sources: [
			"slvwd.com/169/About-Us",
			"Quail Hollow",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "boulder-creek-ca-plumbing-septic-services.md",
		unique: "Lots outside Bear Creek Estates still use",
		sources: [
			"slvwd.com/175/History",
			"CSA07-BoulderCreekSanitation",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "bonny-doon-ca-plumbing-septic-services.md",
		unique: "Ridge parcels on Empire Grade and Pine Flat",
		sources: [
			"4.16_Utilities%20DEIR.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "brookdale-ca-plumbing-septic-services.md",
		unique: "Tight Brookdale canyon lots still use",
		sources: [
			"slvwd.com/169/About-Us",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "zayante-ca-plumbing-septic-services.md",
		unique: "Zayante canyon and Hihn Road parcels",
		sources: [
			"Olympia wellfield",
			"DocumentCenter/View/3180/CCR-2025",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "lompico-ca-plumbing-septic-services.md",
		unique: "Lompico canyon lots after the former county water district merger",
		sources: [
			"2025-UWMP---SLVWD",
			"GP_AppL_%20PublicServiceProviders_FINAL.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "corralitos-ca-plumbing-septic-services.md",
		unique: "including setbacks from wells and seasonal creeks",
		sources: [
			"4.16_Utilities%20DEIR.pdf",
			"GP_AppL_%20PublicServiceProviders_FINAL.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "davenport-ca-plumbing-septic-services.md",
		unique:
			"Bluff and dairy-flat lots outside the Davenport County Sanitation District still use",
		sources: [
			"DavenportCountySanitationDistrict",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "la-selva-beach-ca-plumbing-septic-services.md",
		unique:
			"La Selva Beach lots outside Place de Mer and the named beach CSAs still use",
		sources: [
			"soquelcreekwater.org/242/Facts-Figures-Maps",
			"CSA02-PlacedeMer",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "rio-del-mar-ca-plumbing-septic-services.md",
		unique:
			"Inland and bluff Rio Del Mar lots that missed the coastal sewer main still use",
		sources: [
			"soquelcreekwater.org/242/Facts-Figures-Maps",
			"soquelcreekwater.org/238/Water-Hardness",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "freedom-ca-plumbing-septic-services.md",
		unique:
			"Freedom parcels outside the Freedom County Sanitation District still use",
		sources: [
			"FreedomCountySanitationDistrict",
			"watsonville.gov/714/Water-Division",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "twin-lakes-ca-plumbing-septic-services.md",
		unique:
			"Bluff-top Twin Lakes parcels off the Live Oak collection grid still use",
		sources: [
			"SantaCruzCountySanitationDistrict",
			"GP_AppL_%20PublicServiceProviders_FINAL.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "pasatiempo-ca-plumbing-septic-services.md",
		unique:
			"Pasatiempo hillside lots outside Rolling Woods and Woods Cove still use",
		sources: [
			"CSA10-RollingWoods",
			"4.16_Utilities%20DEIR.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "mount-hermon-ca-plumbing-septic-services.md",
		unique: "Mount Hermon conference-ground and canyon lots still use",
		sources: [
			"2025-UWMP---SLVWD",
			"4.16_Utilities%20DEIR.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "aptos-hills-larkin-valley-ca-plumbing-septic-services.md",
		unique: "Equestrian oak-hill lots above Larkin Valley Road still use",
		sources: [
			"4.16_Utilities%20DEIR.pdf",
			"GP_AppL_%20PublicServiceProviders_FINAL.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "amesti-ca-plumbing-septic-services.md",
		unique: "Pinto Lake Amesti Road remaining septic lots still use",
		sources: [
			"FreedomCountySanitationDistrict",
			"CSA-12-MSR-Adopted-Version.pdf",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "day-valley-ca-plumbing-septic-services.md",
		unique: "Day Valley Road equestrian lots still use",
		sources: [
			"centralwaterdistrict.us.com",
			"Day Valley Road",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "interlaken-ca-plumbing-septic-services.md",
		unique:
			"Interlaken lots outside the Salsipuedes Sanitary District still use",
		sources: [
			"salsipuedessanitary.specialdistrict.org",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "las-lomas-ca-plumbing-septic-services.md",
		unique:
			"Las Lomas lots outside the Pajaro County Sanitation District still use",
		sources: [
			"calwater.com/ccrs/sln-ll-2024",
			"pajaro-county-sanitation-district",
			"monterey-county-local-agency-management-program-lamp",
			"owts_policy.html",
		],
		owtsNeedle:
			"countyofmonterey.gov/government/departments-a-h/health/environmental-health/environmental-health-review/onsite-wastewater-treatment-systems",
	},
	{
		file: "paradise-park-ca-plumbing-septic-services.md",
		unique: "Paradise Park river-corridor cabin lots still use",
		sources: [
			"4.16_Utilities%20DEIR.pdf",
			"slvwd.com/169/About-Us",
			"LocalAgencyManagementProgram",
			"owts_policy.html",
		],
	},
	{
		file: "los-gatos-ca-plumbing-septic-services.md",
		unique:
			"Los Gatos hillside lots still on septic use Santa Clara County Environmental Health",
		sources: [
			"losgatosca.gov/209/Permit-Applications",
			"sjwater.com/media",
			"SCC_OWTS_D_LAMP_8-29-2014.pdf",
			"owts_policy.html",
		],
		owtsNeedle:
			"deh.santaclaracounty.gov/land-use/apply-onsite-wastewater-treatment-system-owts",
	},
	{
		file: "saratoga-ca-plumbing-septic-services.md",
		unique:
			"Saratoga western hillside lots still on septic use Santa Clara County Environmental Health",
		sources: [
			"saratoga.ca.us/698/Frequently-Asked-Questions",
			"Saratoga-Outside-Agency-List",
			"SCC_OWTS_D_LAMP_8-29-2014.pdf",
			"owts_policy.html",
		],
		owtsNeedle:
			"deh.santaclaracounty.gov/land-use/apply-onsite-wastewater-treatment-system-owts",
	},
] as const

// City pages answer the questions people ask assistants about their town.
// The same section feeds the FAQPage markup in components/content-page.tsx.
for (const file of files) {
	test(`${file} has a FAQ section before its closing call to action`, () => {
		const { content } = matter(fs.readFileSync(path.join(dir, file), "utf8"))
		const { sections } = splitContentBands(content)
		const index = sections.findIndex(
			(section) => section.heading === "Frequently Asked Questions",
		)
		assert.ok(index >= 0, "missing Frequently Asked Questions section")
		// Town hubs append related services, nearby towns, and the free-quote
		// CTA in the page layout after the markdown, so FAQ may close the
		// article without a leftover boilerplate closer.

		const pairs = extractFaqPairs(sections[index]!.body)
		assert.ok(
			pairs.length >= 3,
			`expected at least 3 questions, got ${pairs.length}`,
		)
		for (const pair of pairs) {
			assert.ok(pair.question.endsWith("?"), pair.question)
		}
	})
}

test("deep town hubs keep distinct local facts, six to eight FAQs, and sources", () => {
	const bodies = new Map<string, string>()
	for (const town of deepTowns) {
		const raw = fs.readFileSync(path.join(dir, town.file), "utf8")
		const { content } = matter(raw)
		bodies.set(town.file, content)

		assert.equal(
			businessFactIssues(content).length,
			0,
			`${town.file}: ${businessFactIssues(content).join("; ")}`,
		)
		assert.match(content, /831\.225\.4344/, town.file)
		assert.match(content, /Get a Free Quote/, town.file)
		assert.match(content, /does not pump/, town.file)
		assert.match(content, /^## Sources$/m, town.file)
		const owtsNeedle =
			"owtsNeedle" in town
				? town.owtsNeedle
				: "scceh.com/NewHome/Programs/LandUse/OWTSNewDevelopment"
		assert.ok(
			content.includes(owtsNeedle),
			`${town.file} missing ${owtsNeedle}`,
		)
		assert.match(
			content,
			new RegExp(town.unique.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
		)
		for (const source of town.sources) {
			assert.ok(content.includes(source), `${town.file} missing ${source}`)
		}
		for (const href of coreServiceHrefs) {
			assert.ok(content.includes(href), `${town.file} missing ${href}`)
		}

		const { sections } = splitContentBands(content)
		const faq = sections.find(
			(section) => section.heading === "Frequently Asked Questions",
		)
		assert.ok(faq, `${town.file} missing FAQ heading`)
		const pairs = extractFaqPairs(faq!.body)
		assert.ok(
			pairs.length >= 6 && pairs.length <= 8,
			`${town.file}: expected 6 to 8 local FAQs, got ${pairs.length}`,
		)
		const pumping = pairs.find((pair) =>
			/pump septic tanks/i.test(pair.question),
		)
		assert.ok(pumping, `${town.file} missing not-pumping FAQ`)
		assert.match(pumping!.answer, /^No\./)
		for (const pair of pairs) {
			assert.doesNotMatch(
				`${pair.question} ${pair.answer}`,
				heldFaqClaim,
				`${town.file}: ${pair.question}`,
			)
			assert.doesNotMatch(
				`${pair.question} ${pair.answer}`,
				/Satisfaction guaranteed|Since 2005|Fast response|24\s*\/\s*7|\bemergenc(?:y|ies)\b/i,
			)
		}
	}

	for (const town of deepTowns) {
		const hits = [...bodies.entries()].filter(([, body]) =>
			body.includes(town.unique),
		)
		assert.equal(
			hits.length,
			1,
			`${town.unique} leaked into ${hits.map(([file]) => file).join(", ")}`,
		)
	}
})
