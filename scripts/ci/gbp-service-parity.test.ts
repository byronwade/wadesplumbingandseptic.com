import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import { normalizeConversion } from "../../lib/content-conversion"
import {
	gbpRecommendedServices,
	gbpServiceType,
	normalizeServiceLabel,
	unservedTowns,
} from "../../lib/gbp-services"
import { servedTowns } from "../../lib/public-facts"
import { serviceAreaLocations } from "../../lib/service-areas"
import { listedServicePages } from "../../lib/service-listings"
import { serviceJsonLd } from "../../lib/seo"

const servicesDir = path.join("content", "services")

test("every recommended GBP service maps to a live service page", () => {
	const listed = new Set(listedServicePages().map((service) => service.slug))
	for (const service of gbpRecommendedServices) {
		const file = path.join(servicesDir, `${service.slug}.md`)
		assert.ok(fs.existsSync(file), `${service.name} missing ${file}`)
		assert.ok(listed.has(service.slug), `${service.slug} is not listed`)
		const { data, content } = matter(fs.readFileSync(file, "utf8"))
		const title = String(data.title ?? "")
		const heroTitle = String(data.heroTitle ?? "")
		const haystack = `${title}\n${heroTitle}\n${content.slice(0, 1200)}`
		assert.ok(
			normalizeServiceLabel(haystack).includes(
				normalizeServiceLabel(service.name),
			),
			`${service.slug} should name "${service.name}" in title, H1, or opening copy`,
		)
		const schema = serviceJsonLd({
			slug: service.slug,
			title,
			description: String(data.description ?? ""),
			content: "",
			conversion: normalizeConversion(null, {
				slug: service.slug,
				title,
				description: String(data.description ?? ""),
			}),
		})
		assert.equal(schema.serviceType, service.name, service.slug)
		assert.equal(gbpServiceType(service.slug, title), service.name)
	}
})

test("GBP mapping never advertises septic tank pumping", () => {
	for (const service of gbpRecommendedServices) {
		assert.doesNotMatch(service.slug, /pumping/)
		assert.doesNotMatch(service.name, /pumping/i)
	}
})

test("service-area catalog, hubs, and schema omit Campbell and Cupertino", () => {
	const hubNames = new Set(serviceAreaLocations.map((item) => item.name))
	const listedTowns = new Set(servedTowns())
	const areasMd = fs.readFileSync("content/pages/service-areas.md", "utf8")
	for (const town of unservedTowns) {
		assert.equal(hubNames.has(town), false, town)
		assert.equal(listedTowns.has(town), false, town)
		assert.doesNotMatch(
			areasMd,
			new RegExp(`/service-area/${town.toLowerCase()}-ca-plumbing`),
		)
	}
})
