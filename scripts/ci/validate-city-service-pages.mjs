#!/usr/bin/env node
/**
 * Ensures city × service pSEO rows are unique and complete.
 * Run: npm run ci:city-service
 */
import path from "node:path"
import { pathToFileURL } from "node:url"

async function main() {
	const modPath = pathToFileURL(
		path.join(process.cwd(), "lib/city-service-pages.ts"),
	).href
	const { cityServicePages, getCityLocation } = await import(modPath)

	const errors = []
	const seen = new Set()
	const localAngles = new Set()

	for (const page of cityServicePages) {
		const key = `${page.citySlug}/${page.serviceSlug}`
		if (seen.has(key)) errors.push(`Duplicate page: ${key}`)
		seen.add(key)

		if (!getCityLocation(page.citySlug)) {
			errors.push(`${key}: unknown citySlug (not in serviceAreaLocations)`)
		}

		if (!page.serviceTitle?.trim()) {
			errors.push(`${key}: missing serviceTitle`)
		}

		const angle = String(page.localAngle ?? "").trim()
		if (angle.length < 80) {
			errors.push(
				`${key}: localAngle too short (${angle.length}); need unique local detail`,
			)
		}
		if (localAngles.has(angle)) {
			errors.push(`${key}: duplicate localAngle (city-name swap risk)`)
		}
		localAngles.add(angle)

		if (!Array.isArray(page.commonIssues) || page.commonIssues.length < 3) {
			errors.push(`${key}: need at least 3 commonIssues`)
		}

		if (!Array.isArray(page.nearbySlugs) || page.nearbySlugs.length < 2) {
			errors.push(`${key}: need at least 2 nearbySlugs`)
		}

		for (const nearby of page.nearbySlugs ?? []) {
			if (!getCityLocation(nearby)) {
				errors.push(`${key}: unknown nearbySlug "${nearby}"`)
			}
		}

		const banned =
			/\u2014|\u2013|Effortless|Optimize Your|Top-Quality|Ensure Optimal|24\/7|emergency line|after-hours emergency|unusually green patches|lush grass/i
		const haystack = [
			page.serviceTitle,
			page.localAngle,
			page.localDetail ?? "",
			page.localHeading ?? "",
			page.metaDescription ?? "",
			...(page.commonIssues ?? []),
			page.permitNote ?? "",
			...(page.faq ?? []).flatMap((item) => [item.question, item.answer]),
			...(page.sources ?? []).flatMap((source) => [
				source.publisher,
				source.title,
			]),
			...(page.relatedGuides ?? []).map((guide) => guide.title),
		].join("\n")
		if (banned.test(haystack)) {
			errors.push(
				`${key}: banned dash, spammy phrase, lush-grass symptom, or 24/7/emergency-line claim`,
			)
		}

		if (page.serviceSlug === "septic-tank-maintenance-and-care") {
			const saleParagraph =
				"Since July 1, 2023, Santa Cruz County requires a septic tank inspection report"
			const saleCount = haystack.split(saleParagraph).length - 1
			if (saleCount > 1) {
				errors.push(
					`${key}: county-sale paragraph appears ${saleCount} times; keep one instance`,
				)
			}
		}

		if (page.metaDescription) {
			const meta = String(page.metaDescription).trim()
			if (meta.length < 120 || meta.length > 155) {
				errors.push(
					`${key}: metaDescription is ${meta.length} characters (want 120-155)`,
				)
			}
			if (/…|\.\.\.$/.test(meta)) {
				errors.push(`${key}: metaDescription is truncated with an ellipsis`)
			}
		}

		if (page.sources) {
			if (page.sources.length < 3) {
				errors.push(
					`${key}: sources has ${page.sources.length}; need at least 3`,
				)
			}
			for (const source of page.sources) {
				if (!source.publisher?.trim() || !source.title?.trim()) {
					errors.push(`${key}: source missing publisher or title`)
				}
				if (!/^https:\/\//.test(source.href ?? "")) {
					errors.push(`${key}: source href must be https (${source.href})`)
				}
			}
		}

		if (page.faq && page.faq.length < 2) {
			errors.push(
				`${key}: authored faq has ${page.faq.length}; need at least 2`,
			)
		}
	}

	const deepRefresh = [
		"aptos/hydro-jetting",
		"rio-del-mar/drain-cleaning",
		"davenport/leak-detection",
		"live-oak/drain-cleaning",
		"capitola/drain-cleaning",
		"aptos/water-heater-installation",
		"santa-cruz/hydro-jetting",
		"santa-cruz/drain-cleaning",
		"scotts-valley/drain-cleaning",
		"lompico/septic-tank-inspection-and-assessment",
		"watsonville/drain-cleaning",
		"scotts-valley/water-heater-installation",
		"zayante/septic-tank-inspection-and-assessment",
		"soquel/trenchless-sewer-line-replacement",
		"brookdale/septic-tank-inspection-and-assessment",
		"watsonville/water-heater-installation",
		"felton/septic-tank-inspection-and-assessment",
		"bonny-doon/engineered-septic-system-installation",
		"ben-lomond/engineered-septic-system-installation",
		"santa-cruz/water-heater-installation",
		"ben-lomond/septic-tank-maintenance-and-care",
		"felton/septic-tank-maintenance-and-care",
		"boulder-creek/septic-tank-maintenance-and-care",
		"bonny-doon/septic-tank-maintenance-and-care",
		"scotts-valley/septic-tank-maintenance-and-care",
	]
	for (const key of deepRefresh) {
		const page = cityServicePages.find(
			(item) => `${item.citySlug}/${item.serviceSlug}` === key,
		)
		if (!page) {
			errors.push(`${key}: missing from cityServicePages`)
			continue
		}
		if (!page.localDetail || page.localDetail.trim().length < 400) {
			errors.push(`${key}: localDetail too short for a deep city-service page`)
		}
		if (!page.localHeading?.trim()) {
			errors.push(`${key}: missing unique localHeading`)
		}
		if (!page.sources || page.sources.length < 3) {
			errors.push(`${key}: deep page needs a Sources list`)
		}
		if (!page.faq || page.faq.length < 2) {
			errors.push(`${key}: deep page needs at least 2 unique FAQs`)
		}
		if (!page.metaDescription?.trim()) {
			errors.push(`${key}: deep page needs a complete metaDescription`)
		}
	}

	const saleFaq = cityServicePages
		.find(
			(item) =>
				item.citySlug === "scotts-valley" &&
				item.serviceSlug === "septic-tank-maintenance-and-care",
		)
		?.faq?.find((item) => /sell a Scotts Valley home/i.test(item.question))
	if (
		!saleFaq?.answer.includes("30 days of close") ||
		!saleFaq.answer.includes("90 days of close")
	) {
		errors.push(
			"scotts-valley/septic-tank-maintenance-and-care: sale FAQ must keep the 30-day permit filing window and 90-day finish window",
		)
	}

	const requiredSourceHrefs = {
		"boulder-creek/septic-tank-maintenance-and-care": [
			"slvwd.com/175/History",
			"CSA07-BoulderCreekSanitation",
		],
		"bonny-doon/septic-tank-maintenance-and-care": [
			"slvwd.com/169/About-Us",
			"4.16_Utilities%20DEIR.pdf",
			"SantaCruzCountySanitationDistrict",
		],
		"scotts-valley/septic-tank-maintenance-and-care": [
			"svwd.org/About",
			"SantaCruzCountySanitationDistrict",
		],
	}
	for (const [key, needles] of Object.entries(requiredSourceHrefs)) {
		const page = cityServicePages.find(
			(item) => `${item.citySlug}/${item.serviceSlug}` === key,
		)
		const hrefs = (page?.sources ?? []).map((source) => source.href).join("\n")
		for (const needle of needles) {
			if (!hrefs.includes(needle)) {
				errors.push(`${key}: sources must include ${needle}`)
			}
		}
	}

	const metaDescriptions = new Map()
	for (const page of cityServicePages) {
		const key = `${page.citySlug}/${page.serviceSlug}`
		const meta = String(page.metaDescription ?? "").trim()
		if (!meta) continue
		if (metaDescriptions.has(meta)) {
			errors.push(
				`${key}: duplicate metaDescription (also ${metaDescriptions.get(meta)})`,
			)
		}
		metaDescriptions.set(meta, key)
	}

	console.log(`Validated ${cityServicePages.length} city × service pages`)

	if (errors.length) {
		console.error(`Errors (${errors.length}):`)
		for (const error of errors) console.error(`  - ${error}`)
		process.exit(1)
	}

	console.log("City × service validation passed")
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
