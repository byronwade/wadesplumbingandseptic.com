import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { ContentDocument } from "../../lib/content"
import { normalizeConversion } from "../../lib/content-conversion"
import { serviceAreasGeoJSON } from "../../lib/service-areas-geojson"
import {
	coverageDependsOnAddress,
	serviceAreaCountyOrder,
	serviceAreaLocations,
} from "../../lib/service-areas"
import {
	areaServedDriftIssues,
	areaServedIds,
	businessId,
	cityNameFromServiceArea,
	expectedAreaServedIds,
	forbiddenCountywideAreaNames,
	localBusinessJsonLd,
	openingHoursJsonLd,
	santaCruzCountyId,
	serviceAreaJsonLd,
	serviceAreaWebPageJsonLd,
	websiteId,
} from "../../lib/seo"
import {
	cityServicePages,
	cityServicePath,
	locationForServiceAreaPathname,
	publishedServiceAreaPathnames,
} from "../../lib/city-service-pages"
import { siteConfig } from "../../lib/site"

function documentFor(href: string): ContentDocument {
	const slug = href.slice(1)
	const title = "Existing service-area page"
	const description = "Existing page description"
	return {
		slug,
		title,
		description,
		content: "",
		conversion: normalizeConversion(null, { slug, title, description }),
	}
}

test("business schema links every existing mapped community exactly once", () => {
	const areas = localBusinessJsonLd().areaServed
	for (const location of serviceAreaLocations) {
		const matches = areas.filter(
			(area) =>
				"@id" in area &&
				area["@id"] === `${siteConfig.url}${location.href}#area`,
		)
		assert.equal(matches.length, 1, location.name)
		const place = matches[0] as {
			"@type"?: string
			name?: string
			url?: string
		}
		assert.equal(place["@type"], "Place", location.name)
		assert.equal(place.name, location.name)
		assert.equal(place.url, `${siteConfig.url}${location.href}`)
	}
	// One countywide entry (Santa Cruz) plus every mapped community.
	assert.equal(areas.length, serviceAreaLocations.length + 1)
	assert.deepEqual(areaServedDriftIssues(areas), [])
	for (const forbidden of forbiddenCountywideAreaNames) {
		assert.ok(
			!areas.some((area) => (area as { name?: string }).name === forbidden),
			`${forbidden} is selected communities only, never countywide`,
		)
	}
	for (const outsider of ["Campbell", "Cupertino"]) {
		assert.ok(
			!areas.some((area) => (area as { name?: string }).name === outsider),
			`${outsider} is not a served town`,
		)
	}
})

test("town hubs emit a WebPage node linked to #service, #area, and #business", () => {
	for (const location of serviceAreaLocations) {
		const document = {
			...documentFor(location.href),
			image: "/images/locations/santa-cruz-redwoods.webp",
		}
		const webPage = serviceAreaWebPageJsonLd(
			document,
			cityNameFromServiceArea(document),
		)
		const url = `${siteConfig.url}${location.href}`
		assert.equal(webPage["@type"], "WebPage", location.slug)
		assert.equal(webPage["@id"], `${url}#webpage`, location.slug)
		assert.equal(webPage.url, url, location.slug)
		assert.deepEqual(webPage.isPartOf, { "@id": websiteId }, location.slug)
		assert.deepEqual(webPage.about, { "@id": `${url}#area` }, location.slug)
		assert.deepEqual(
			webPage.mainEntity,
			{ "@id": `${url}#service` },
			location.slug,
		)
		assert.deepEqual(webPage.publisher, { "@id": businessId }, location.slug)
		assert.equal(webPage.speakable["@type"], "SpeakableSpecification")
		assert.ok(
			webPage.speakable.cssSelector.includes("h1.speakable-headline"),
			location.slug,
		)
		assert.ok(
			webPage.speakable.cssSelector.includes(".speakable-summary"),
			location.slug,
		)
		assert.ok(webPage.primaryImageOfPage, location.slug)
		assert.equal(
			webPage.primaryImageOfPage.url,
			`${siteConfig.url}/images/locations/santa-cruz-redwoods.webp`,
			location.slug,
		)
	}
})

test("community schema reuses its existing URL, name and county", () => {
	for (const location of serviceAreaLocations) {
		const document = documentFor(location.href)
		const schema = serviceAreaJsonLd(
			document,
			cityNameFromServiceArea(document),
		)
		const area = schema.areaServed as Record<string, unknown>
		assert.equal(schema["@id"], `${siteConfig.url}${location.href}#service`)
		assert.deepEqual(schema.hoursAvailable, openingHoursJsonLd())
		assert.equal(area.name, location.name)
		assert.equal(area.url, `${siteConfig.url}${location.href}`)
		assert.equal(area["@id"], `${siteConfig.url}${location.href}#area`)
		if (location.county === "Santa Cruz County") {
			assert.deepEqual(area.containedInPlace, { "@id": santaCruzCountyId })
		} else {
			assert.deepEqual(area.containedInPlace, {
				"@type": "AdministrativeArea",
				name: `${location.county}, California`,
			})
		}
		assert.equal(schema.provider["@id"], `${siteConfig.url}/#business`)
	}
})

test("Los Gatos and Saratoga are in the recorded Santa Clara county", () => {
	for (const city of ["los-gatos", "saratoga"]) {
		const document = documentFor(
			`/service-area/${city}-ca-plumbing-septic-services`,
		)
		const schema = serviceAreaJsonLd(
			document,
			cityNameFromServiceArea(document),
		)
		assert.equal(
			(schema.areaServed as { containedInPlace: { name: string } })
				.containedInPlace.name,
			"Santa Clara County, California",
		)
	}
})

function pointInRing(point: [number, number], ring: number[][]) {
	const [x, y] = point
	let inside = false
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		const xi = ring[i]![0]!
		const yi = ring[i]![1]!
		const xj = ring[j]![0]!
		const yj = ring[j]![1]!
		const intersect =
			yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
		if (intersect) inside = !inside
	}
	return inside
}

test("coverage polygon includes every mapped town and names selected Las Lomas", () => {
	const feature = serviceAreasGeoJSON.features[0]
	assert.ok(feature)
	assert.equal(feature.geometry.type, "Polygon")
	const ring = feature.geometry.coordinates[0]
	assert.ok(ring)
	assert.match(feature.properties.description, /Las Lomas/)
	assert.match(feature.properties.description, /Los Gatos/)
	assert.match(feature.properties.description, /Saratoga/)
	assert.doesNotMatch(feature.properties.description, /all of Monterey/i)
	assert.doesNotMatch(feature.properties.description, /countywide Santa Clara/i)
	for (const location of serviceAreaLocations) {
		assert.equal(
			pointInRing(location.coordinates, ring),
			true,
			`${location.name} ${location.coordinates.join(",")} is outside the coverage polygon`,
		)
	}
	const mapSource = fs.readFileSync("components/service-areas-map.tsx", "utf8")
	assert.match(mapSource, /selected Las Lomas/)
	const home = fs.readFileSync("src/routes/_site/index.tsx", "utf8")
	assert.match(home, /faqPageJsonLd/)
	assert.equal(home.includes("listedServicesJsonLd"), false)
	assert.equal(home.includes("offerCatalogJsonLd"), false)
	assert.equal(home.includes("getCollection"), false)
})

test("Las Lomas is selected Monterey County coverage, not Santa Cruz County", () => {
	const location = serviceAreaLocations.find(
		(item) => item.slug === "las-lomas",
	)
	assert.ok(location)
	assert.equal(location.county, "Monterey County")
	assert.equal(coverageDependsOnAddress(location), true)
	const document = documentFor(location.href)
	const schema = serviceAreaJsonLd(document, cityNameFromServiceArea(document))
	assert.equal(
		(schema.areaServed as { containedInPlace: { name: string } })
			.containedInPlace.name,
		"Monterey County, California",
	)
	assert.equal(
		[...new Set(serviceAreaLocations.map((item) => item.county))].sort().join(),
		[...serviceAreaCountyOrder].slice().sort().join(),
	)
})

test("unmapped pages never acquire an assumed county or registry entity", () => {
	const schema = serviceAreaJsonLd(
		documentFor("/service-area/unmapped"),
		"Unmapped",
	)
	assert.equal(schema.areaServed.name, "Unmapped")
	assert.ok(!("containedInPlace" in schema.areaServed))
	assert.ok(!("@id" in schema.areaServed))
})

test("business references resolve to the community pages' location entities", () => {
	const areas = localBusinessJsonLd().areaServed
	for (const location of serviceAreaLocations) {
		const document = documentFor(location.href)
		const schema = serviceAreaJsonLd(
			document,
			cityNameFromServiceArea(document),
		)
		const area = schema.areaServed as Record<string, unknown>
		assert.ok(
			areas.some((entry) => "@id" in entry && entry["@id"] === area["@id"]),
		)
	}
})

test("every mapped community links to existing content with unique identifiers", () => {
	const ids = new Set<string>()
	const slugs = new Set<string>()
	for (const location of serviceAreaLocations) {
		assert.ok(
			fs.existsSync(path.join("content/pages", `${location.href.slice(1)}.md`)),
		)
		assert.ok(!ids.has(location.href), location.href)
		assert.ok(!slugs.has(location.slug), location.slug)
		ids.add(location.href)
		slugs.add(location.slug)
	}
})

test("all 55 published /service-area/* URLs map to areaServed Place #area ids", () => {
	const paths = publishedServiceAreaPathnames()
	assert.equal(serviceAreaLocations.length, 30)
	assert.equal(cityServicePages.length, 25)
	assert.equal(paths.length, 55)
	assert.equal(new Set(paths).size, 55)

	const areaIds = areaServedIds(localBusinessJsonLd().areaServed)
	assert.deepEqual(areaIds, expectedAreaServedIds())
	assert.equal(areaIds.length, 31)

	for (const pathname of paths) {
		const location = locationForServiceAreaPathname(pathname)
		assert.ok(location, pathname)
		const areaId = `${siteConfig.url}${location.href}#area`
		assert.ok(areaIds.includes(areaId), `${pathname} -> ${areaId}`)
		if (pathname === location.href) continue
		assert.equal(
			pathname,
			cityServicePath(location.slug, pathname.split("/")[3]!),
			pathname,
		)
	}

	for (const page of cityServicePages) {
		const location = locationForServiceAreaPathname(
			cityServicePath(page.citySlug, page.serviceSlug),
		)
		assert.ok(location, page.citySlug)
		assert.equal(location.slug, page.citySlug)
		assert.ok(
			!areaIds.includes(
				`${siteConfig.url}${cityServicePath(page.citySlug, page.serviceSlug)}#area`,
			),
			"city-service spokes must not mint extra #area Place ids",
		)
	}
})

test("only the sitewide business node is typed as a Plumber", () => {
	// Other nodes reference it by @id. A second typed Plumber without an
	// address or phone is reported as a LocalBusiness markup error.
	const offenders = ["src", "lib", "components"]
		.flatMap((root) =>
			fs
				.readdirSync(root, { recursive: true, withFileTypes: true })
				.filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
				.map((entry) => path.join(entry.parentPath, entry.name)),
		)
		.filter((file) => file !== path.join("lib", "seo.ts"))
		.filter((file) =>
			/"@type":\s*(?:\[[^\]]*)?"Plumber"/.test(fs.readFileSync(file, "utf8")),
		)
	assert.deepEqual(offenders, [])
})
