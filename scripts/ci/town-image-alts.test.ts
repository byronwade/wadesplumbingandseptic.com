import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import { cityServicePages } from "../../lib/city-service-pages"
import {
	cityServiceImageAlt,
	descriptiveCardImageAlt,
	GENERIC_STOCK_ALTS,
	isGenericStockAlt,
} from "../../lib/page-image-alts"
import { serviceAreaLocations } from "../../lib/service-areas"

function otherTownNames(current: string) {
	const skip = new Set(
		["Santa Cruz County", "Santa Cruz Mountains", current].map((name) =>
			name.toLowerCase(),
		),
	)
	return serviceAreaLocations
		.map((location) => location.name)
		.filter((name) => !skip.has(name.toLowerCase()))
		.sort((a, b) => b.length - a.length)
}

function altMentionsOtherTown(alt: string, current: string) {
	const currentPattern = new RegExp(
		current.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
		"gi",
	)
	const stripped = alt
		.replace(currentPattern, " ")
		.replace(/Santa Cruz County/gi, " ")
		.replace(/Santa Cruz Mountains/gi, " ")
	for (const name of otherTownNames(current)) {
		const pattern = new RegExp(
			`(^|[^a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`,
			"i",
		)
		if (pattern.test(stripped)) return name
	}
	return null
}

test("town hub image alts are descriptive and name only that town", () => {
	const dir = path.join("content", "pages", "service-area")
	for (const location of serviceAreaLocations) {
		const file = path.join(
			dir,
			`${location.slug}-ca-plumbing-septic-services.md`,
		)
		const { data } = matter(fs.readFileSync(file, "utf8"))
		const alt = String(data.imageAlt ?? "").trim()
		assert.ok(alt, `${location.slug} missing imageAlt`)
		assert.ok(
			alt.length >= 24,
			`${location.slug} imageAlt is too short: ${alt}`,
		)
		assert.ok(
			alt.toLowerCase().includes(location.name.toLowerCase()),
			`${location.slug} imageAlt does not name the town: ${alt}`,
		)
		const other = altMentionsOtherTown(alt, location.name)
		assert.equal(
			other,
			null,
			`${location.slug} imageAlt names ${other}: ${alt}`,
		)
		assert.ok(
			!isGenericStockAlt(alt),
			`${location.slug} still uses generic stock alt: ${alt}`,
		)
	}
})

test("service offering image alts are descriptive and not generic stock labels", () => {
	const dir = path.join("content", "services")
	for (const name of fs
		.readdirSync(dir)
		.filter((file) => file.endsWith(".md"))) {
		const { data } = matter(fs.readFileSync(path.join(dir, name), "utf8"))
		const alt = String(data.imageAlt ?? "").trim()
		const title = String(data.title ?? name)
		assert.ok(alt, `${name} missing imageAlt`)
		assert.ok(alt.length >= 24, `${name} imageAlt is too short: ${alt}`)
		assert.ok(
			!isGenericStockAlt(alt),
			`${name} still uses generic stock alt: ${alt}`,
		)
		assert.notEqual(alt, "", `${name} empty imageAlt`)
		assert.ok(
			/santa cruz county|septic|plumb|drain|sewer|water|heater|pipe|toilet|shower|fixture|backflow|grease|jet|camera|sump|filter|tankless|leak|gas/i.test(
				`${title} ${alt}`,
			),
			`${name} alt is not service-specific: ${alt}`,
		)
	}
})

test("city-service hero alts are built from town and service metadata", () => {
	for (const page of cityServicePages) {
		const location = serviceAreaLocations.find(
			(item) => item.slug === page.citySlug,
		)
		assert.ok(location, page.citySlug)
		const alt = cityServiceImageAlt(page.serviceTitle, location.name)
		assert.ok(alt.includes(page.serviceTitle), alt)
		assert.ok(alt.includes(location.name), alt)
		const other = altMentionsOtherTown(alt, location.name)
		assert.equal(
			other,
			null,
			`${page.citySlug} city-service alt names ${other}`,
		)
	}
})

test("related-card alts replace generic stock labels with the item title", () => {
	assert.ok(GENERIC_STOCK_ALTS.length >= 10)
	assert.equal(
		descriptiveCardImageAlt(
			"Stacked concrete pipes ready for installation",
			"Sewer Line Repair for Santa Cruz County Homes",
		),
		"Sewer Line Repair for Santa Cruz County Homes",
	)
	assert.equal(
		descriptiveCardImageAlt(
			"Drain clearing service for Santa Cruz County homes",
			"Drain Cleaning",
		),
		"Drain clearing service for Santa Cruz County homes",
	)
	assert.equal(
		descriptiveCardImageAlt("", "Hydro Jetting"),
		"Hydro Jetting for Santa Cruz County homes",
	)
})
