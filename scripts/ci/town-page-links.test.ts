import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CallButton } from "../../components/call-button"
import { ServiceTownLinks } from "../../components/service-town-links"
import { TownPageLinks } from "../../components/town-page-links"
import {
	coreServiceSlugs,
	freeQuoteCtaLabel,
	freeQuoteHref,
} from "../../lib/public-facts"
import { serviceAreaLocations } from "../../lib/service-areas"
import {
	clampDescription,
	META_DESCRIPTION_MAX,
	TITLE_MAX,
} from "../../lib/seo"
import { siteConfig } from "../../lib/site"
import {
	featuredTownLinks,
	nearbyTownsFor,
	townGuideLinks,
	townInspectionLinksFor,
	townServiceLinks,
} from "../../lib/town-page-links"

test("every town hub has a unique title and meta description", () => {
	const dir = path.join("content", "pages", "service-area")
	const titles = new Map<string, string>()
	const descriptions = new Map<string, string>()
	for (const location of serviceAreaLocations) {
		const file = path.join(
			dir,
			`${location.slug}-ca-plumbing-septic-services.md`,
		)
		const { data } = matter(fs.readFileSync(file, "utf8"))
		const title = String(data.title ?? "")
		const description = String(data.description ?? "")
			.replace(/\s+/g, " ")
			.trim()
		assert.ok(title, location.slug)
		assert.ok(description, location.slug)
		assert.ok(
			title.length >= 48 && title.length <= TITLE_MAX,
			`${location.slug} title is ${title.length} characters (want 48 to ${TITLE_MAX}): ${title}`,
		)
		assert.match(
			title,
			/\bCA\b/,
			`${location.slug} title should include CA: ${title}`,
		)
		assert.match(
			title,
			/: [A-Z]/,
			`${location.slug} title should Title Case the local intent after the colon: ${title}`,
		)
		assert.doesNotMatch(
			title,
			/: [a-z]/,
			`${location.slug} title has lowercase after the colon: ${title}`,
		)
		assert.ok(
			title.toLowerCase().includes(location.name.toLowerCase()),
			location.slug,
		)
		const heroTitle = String(data.heroTitle ?? "")
		assert.match(
			heroTitle,
			/, CA\b/,
			`${location.slug} h1 should include CA: ${heroTitle}`,
		)
		assert.ok(description.includes("831.225.4344"), location.slug)
		assert.ok(
			description.length <= META_DESCRIPTION_MAX,
			`${location.slug} meta description is ${description.length} (max ${META_DESCRIPTION_MAX})`,
		)
		assert.ok(
			clampDescription(description, META_DESCRIPTION_MAX).includes(
				"831.225.4344",
			),
			`${location.slug} clamped meta dropped the phone`,
		)
		assert.ok(
			!titles.has(title),
			`${location.slug} reuses title from ${titles.get(title)}`,
		)
		assert.ok(
			!descriptions.has(description),
			`${location.slug} reuses description from ${descriptions.get(description)}`,
		)
		titles.set(title, location.slug)
		descriptions.set(description, location.slug)
	}
})

test("every mapped town has a hub page and unique nearby towns from the facts list", () => {
	const slugs = new Set(serviceAreaLocations.map((location) => location.slug))
	const dir = path.join("content", "pages", "service-area")
	for (const location of serviceAreaLocations) {
		const file = path.join(
			dir,
			`${location.slug}-ca-plumbing-septic-services.md`,
		)
		assert.ok(fs.existsSync(file), location.href)
		const nearby = nearbyTownsFor(location)
		assert.ok(nearby.length >= 2, location.slug)
		assert.ok(
			nearby.every(
				(item) => slugs.has(item.slug) && item.slug !== location.slug,
			),
			location.slug,
		)
		assert.equal(new Set(nearby.map((item) => item.slug)).size, nearby.length)
	}
})

test("town and service link graphs stay inside the facts-source catalogs", () => {
	const felton = serviceAreaLocations.find((item) => item.slug === "felton")
	assert.ok(felton)
	const services = townServiceLinks(felton)
	assert.equal(
		services.length,
		coreServiceSlugs.length + townInspectionLinksFor(felton).length,
	)
	assert.ok(
		services.every(
			(item) =>
				item.href.startsWith("/service-offerings/") ||
				item.href === "/santa-cruz-septic-inspection-at-sale",
		),
	)
	assert.ok(
		services.some(
			(item) => item.href === "/service-offerings/pipe-repair-and-replacement",
		),
	)
	assert.ok(
		services.some(
			(item) => item.href === "/service-offerings/water-heater-installation",
		),
	)
	assert.ok(
		services.some(
			(item) => item.href === "/service-offerings/sewer-line-inspection",
		),
	)
	assert.ok(
		services.some(
			(item) => item.href === "/santa-cruz-septic-inspection-at-sale",
		),
	)
	const featured = featuredTownLinks()
	assert.ok(featured.length >= 8)
	assert.ok(featured.every((item) => item.featured))
})

test("town hubs render nearby towns, core services, and a free-quote call path", () => {
	const html = renderToStaticMarkup(
		createElement(TownPageLinks, {
			pathname: "/service-area/felton-ca-plumbing-septic-services",
		}),
	)
	assert.ok(html.includes("Services Wade&#x27;s provides in Felton"), html)
	assert.ok(html.includes("/service-offerings/drain-cleaning"), html)
	assert.ok(
		html.includes("/service-offerings/septic-system-installation"),
		html,
	)
	assert.ok(
		html.includes("/service-offerings/engineered-septic-system-installation"),
		html,
	)
	assert.ok(
		html.includes("/service-offerings/pipe-repair-and-replacement"),
		html,
	)
	assert.ok(html.includes("/service-offerings/sewer-line-inspection"), html)
	assert.ok(html.includes("/santa-cruz-septic-inspection-at-sale"), html)
	assert.ok(townGuideLinks.length >= 2 && townGuideLinks.length <= 4)
	assert.ok(html.includes("/maintenance-guide"), html)
	assert.ok(html.includes("not pumping"), html)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
	assert.ok(
		html.includes("/service-area/ben-lomond-ca-plumbing-septic-services"),
	)
	assert.doesNotMatch(html, /Satisfaction guaranteed|Since 2005|Fast response/)
})

test("town hubs keep Call and Get a Free Quote when quote email cannot send", () => {
	const html = renderToStaticMarkup(
		createElement(TownPageLinks, {
			pathname: "/service-area/felton-ca-plumbing-septic-services",
		}),
	)
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
})

test("service pages link featured towns from the facts source", () => {
	const html = renderToStaticMarkup(createElement(ServiceTownLinks))
	assert.ok(html.includes("Towns we serve"), html)
	assert.ok(
		html.includes("/service-area/santa-cruz-ca-plumbing-septic-services"),
	)
	assert.ok(html.includes("/service-areas"), html)
	assert.ok(html.includes("request a free quote"), html)
})

test("call buttons on conversion paths still dial without JavaScript", () => {
	const html = renderToStaticMarkup(
		createElement(CallButton, {
			desktopLabel: `Call ${siteConfig.phone}`,
			size: "lg",
		}),
	)
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
	assert.ok(html.includes(siteConfig.phone), html)
})

const seweredTowns = new Set([
	"santa-cruz",
	"capitola",
	"twin-lakes",
	"live-oak",
	"watsonville",
	"scotts-valley",
])

test("sewered city titles lead with plumbing, not septic inspection", () => {
	const dir = path.join("content", "pages", "service-area")
	for (const location of serviceAreaLocations) {
		if (!seweredTowns.has(location.slug)) continue
		const { data } = matter(
			fs.readFileSync(
				path.join(dir, `${location.slug}-ca-plumbing-septic-services.md`),
				"utf8",
			),
		)
		assert.match(String(data.title), /plumbing repair/i, location.slug)
		assert.doesNotMatch(
			String(data.title),
			/: septic inspection$/i,
			location.slug,
		)
	}
})

test("town hubs open with a unique citable answer, hours, and a free quote", () => {
	const dir = path.join("content", "pages", "service-area")
	const openings = new Map<string, string>()
	for (const location of serviceAreaLocations) {
		const { content } = matter(
			fs.readFileSync(
				path.join(dir, `${location.slug}-ca-plumbing-septic-services.md`),
				"utf8",
			),
		)
		const opening = content.trim().split(/\n\n/)[0] ?? ""
		assert.match(opening, /Wade's Plumbing & Septic does/, location.slug)
		assert.match(opening, /Monday to Friday, 9:00 AM to 5:00 PM/, location.slug)
		assert.match(opening, /Quotes are free/, location.slug)
		assert.ok(opening.includes(location.name), location.slug)
		assert.doesNotMatch(opening, /Need a plumber in/)
		assert.doesNotMatch(
			opening,
			/Satisfaction guaranteed|Since 2005|Fast response/,
		)
		assert.ok(
			!openings.has(opening),
			`${location.slug} reuses opening from ${openings.get(opening)}`,
		)
		openings.set(opening, location.slug)
	}
})

test("every town hub links repair, water heaters, sale inspection, and septic install", () => {
	const dir = path.join("content", "pages", "service-area")
	for (const location of serviceAreaLocations) {
		const { content } = matter(
			fs.readFileSync(
				path.join(dir, `${location.slug}-ca-plumbing-septic-services.md`),
				"utf8",
			),
		)
		for (const href of [
			"/service-offerings/pipe-repair-and-replacement",
			"/service-offerings/water-heater-installation",
			"/service-offerings/septic-system-installation",
			"/service-offerings/engineered-septic-system-installation",
		]) {
			assert.ok(content.includes(href), `${location.slug} missing ${href}`)
		}
		if (location.county === "Santa Cruz County") {
			assert.ok(
				content.includes("/santa-cruz-septic-inspection-at-sale") ||
					content.includes("/service-offerings/sewer-line-inspection") ||
					content.includes("/santa-cruz-sewer-lateral-inspection-at-sale"),
				`${location.slug} missing a sale-inspection path`,
			)
		} else {
			assert.ok(
				content.includes(
					"/service-offerings/septic-tank-inspection-and-assessment",
				),
				`${location.slug} missing septic inspection`,
			)
		}
	}
})

test("out-of-county hubs do not advertise Santa Cruz County sale-inspection rules", () => {
	const losGatos = serviceAreaLocations.find(
		(item) => item.slug === "los-gatos",
	)
	assert.ok(losGatos)
	const html = renderToStaticMarkup(
		createElement(TownPageLinks, {
			pathname: "/service-area/los-gatos-ca-plumbing-septic-services",
		}),
	)
	assert.ok(
		html.includes("/service-offerings/septic-tank-inspection-and-assessment"),
		html,
	)
	assert.doesNotMatch(html, /santa-cruz-septic-inspection-at-sale/)
	assert.ok(
		townInspectionLinksFor(losGatos).every(
			(item) => item.href !== "/santa-cruz-septic-inspection-at-sale",
		),
	)
})
