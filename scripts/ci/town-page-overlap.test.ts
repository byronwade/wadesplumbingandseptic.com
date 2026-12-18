import assert from "node:assert/strict"
import test from "node:test"

import { serviceAreaLocations } from "../../lib/service-areas"
import { allTownPairOverlaps, townOverlap } from "./town-page-overlap"

const slugs = serviceAreaLocations.map((location) => location.slug)

test("named town pairs stay below the Wave 1 overlap target", () => {
	const aptosScotts = townOverlap("aptos", "scotts-valley")
	const aptosBen = townOverlap("aptos", "ben-lomond")
	assert.ok(
		aptosScotts < 0.32,
		`Aptos vs Scotts Valley Jaccard is ${(aptosScotts * 100).toFixed(1)}%`,
	)
	assert.ok(
		aptosBen < 0.36,
		`Aptos vs Ben Lomond Jaccard is ${(aptosBen * 100).toFixed(1)}%`,
	)
})

test("no two town hubs remain near-duplicate doorway pages", () => {
	const rows = allTownPairOverlaps(slugs)
	const mean = rows.reduce((sum, row) => sum + row.jaccard, 0) / rows.length
	const worst = rows[0]
	assert.ok(worst, "expected town pairs")
	assert.ok(
		worst.jaccard < 0.72,
		`worst pair ${worst.a} vs ${worst.b} is ${(worst.jaccard * 100).toFixed(1)}%`,
	)
	assert.ok(
		mean < 0.38,
		`mean town-pair Jaccard is ${(mean * 100).toFixed(1)}%`,
	)
	const losGatosSaratoga = townOverlap("los-gatos", "saratoga")
	assert.ok(
		losGatosSaratoga < 0.72,
		`Los Gatos vs Saratoga Jaccard is ${(losGatosSaratoga * 100).toFixed(1)}%`,
	)
})
