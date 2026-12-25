import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ContentConversionCta } from "../../components/content-conversion-cta"
import { ContentHero } from "../../components/content-hero"
import {
	GoogleReviewButton,
	GoogleReviewInvite,
} from "../../components/google-reviews"
import { SiteFooter } from "../../components/site-footer"
import { TownPageLinks } from "../../components/town-page-links"
import {
	extractContentConversion,
	normalizeConversion,
} from "../../lib/content-conversion"
import { freeQuoteCtaLabel, freeQuoteHref } from "../../lib/public-facts"
import { extractFaqPairs } from "../../lib/seo"
import { serviceAreaLocations } from "../../lib/service-areas"
import { siteConfig } from "../../lib/site"
import { advertisedQuoteFormCopy } from "./json-ld-validate"

const servicesDir = path.join("content", "services")
const townDir = path.join("content", "pages", "service-area")

function splitFrontmatter(raw: string) {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
	assert.ok(match, "expected markdown frontmatter")
	return { frontmatter: match[1]!, body: match[2]! }
}

function markdownIntro(body: string) {
	return body.split(/^## /m)[0] ?? ""
}

function categoryOf(frontmatter: string) {
	const match = frontmatter.match(/^category:\s*(.+)$/m)
	return match?.[1]?.trim() ?? ""
}

test("every service intro names Santa Cruz County and a free quote", () => {
	const files = fs
		.readdirSync(servicesDir)
		.filter((name) => name.endsWith(".md"))
	assert.ok(files.length > 0)
	for (const file of files) {
		const { frontmatter, body } = splitFrontmatter(
			fs.readFileSync(path.join(servicesDir, file), "utf8"),
		)
		const intro = markdownIntro(body)
		assert.match(intro, /Santa Cruz/i, file)
		assert.match(intro, /Quotes are free/i, file)
		assert.doesNotMatch(
			intro,
			/Satisfaction guaranteed|Since 2005|Fast response/,
		)
		assert.doesNotMatch(intro, /24\s*\/\s*7|\bemergenc(?:y|ies)\b/i, file)
		if (categoryOf(frontmatter) === "Septic") {
			assert.match(intro, /do not pump|not pump/i, file)
			assert.match(intro, /engineer/i, file)
		}
	}
})

test("service-area markdown lists every mapped town and no extras", () => {
	const listed = new Set(
		[
			...fs
				.readFileSync("content/pages/service-areas.md", "utf8")
				.matchAll(/\/service-area\/([a-z0-9-]+)-ca-plumbing-septic-services/g),
		].map((match) => match[1]!),
	)
	const mapped = new Set(serviceAreaLocations.map((location) => location.slug))
	assert.deepEqual([...listed].sort(), [...mapped].sort())
})

test("contact copy only names towns already on the service-area map", () => {
	const contact = fs.readFileSync("content/pages/contact.md", "utf8")
	for (const outsider of [
		"Salinas",
		"San Jose",
		"Carmel",
		"Campbell",
		"Cupertino",
	]) {
		assert.equal(
			contact.includes(outsider),
			false,
			`contact.md should not name ${outsider} as a served town`,
		)
	}
	assert.equal(
		contact.includes("Monterey County"),
		false,
		"contact.md must not claim countywide Monterey County coverage",
	)
	assert.match(contact, /service areas/)
	assert.match(contact, /Los Gatos/)
	assert.match(contact, /Saratoga/)
	assert.match(contact, /Las Lomas/)
	assert.match(contact, /Leave us a Google review/)
	assert.doesNotMatch(contact, advertisedQuoteFormCopy)
	const faq = fs.readFileSync("content/pages/faq.md", "utf8")
	assert.match(faq, /Leave us a Google review/)
	assert.ok(faq.includes(siteConfig.googleReviewUrl), faq)
	assert.ok(faq.includes("/review"), faq)
	for (const pair of extractFaqPairs(contact)) {
		assert.doesNotMatch(pair.question, advertisedQuoteFormCopy)
		assert.doesNotMatch(pair.answer, advertisedQuoteFormCopy)
	}
	assert.ok(
		contact.includes(siteConfig.googleReviewUrl),
		"contact.md should use the confirmed Google review URL",
	)
	assert.ok(
		contact.includes("/review"),
		"contact.md should name the /review short path",
	)
	const thankYou = fs.readFileSync("content/pages/thank-you.md", "utf8")
	assert.match(thankYou, /Leave us a Google review/)
	assert.ok(thankYou.includes(siteConfig.googleReviewUrl), thankYou)
	assert.ok(thankYou.includes("/review"), thankYou)
})

test("Google review CTA uses /review and an honest label", () => {
	const button = renderToStaticMarkup(createElement(GoogleReviewButton))
	assert.ok(button.includes('href="/review"'), button)
	assert.ok(button.includes("Leave us a Google review"), button)
	assert.doesNotMatch(button, /★|star rating|AggregateRating|review count/i)

	const invite = renderToStaticMarkup(createElement(GoogleReviewInvite))
	assert.ok(invite.includes('href="/review"'), invite)
	assert.ok(invite.includes("Leave us a Google review"), invite)
	assert.ok(invite.includes(siteConfig.googleBusinessUrl), invite)
})

test("homepage points past customers to Google instead of invented quotes", () => {
	const home = fs.readFileSync("components/home-below-fold.tsx", "utf8")
	const content = fs.readFileSync("lib/home-content.ts", "utf8")
	assert.doesNotMatch(home, /Bailey Cotrona|Aaron Berger/)
	assert.doesNotMatch(content, /Bailey Cotrona|Aaron Berger/)
	assert.ok(home.includes("GoogleReviewButton"), home)
	assert.ok(home.includes("siteConfig.googleBusinessUrl"), home)
	assert.match(home, /Leave us a Google review/)
	assert.doesNotMatch(home, /★|AggregateRating/)
})

test("footer review button and featured towns stay inside the mapped catalog", () => {
	const html = renderToStaticMarkup(createElement(SiteFooter))
	assert.ok(html.includes("Leave us a Google review"), html)
	assert.ok(html.includes('href="/review"'), html)
	assert.ok(
		html.includes("/service-offerings/pipe-repair-and-replacement"),
		html,
	)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
	for (const location of serviceAreaLocations.filter(
		(item) => item.featured || item.slug === "ben-lomond",
	)) {
		assert.ok(html.includes(location.href), location.slug)
	}
	assert.doesNotMatch(html, /yelp/i)
})

test("catalog and company heroes lead with Get a Free Quote", () => {
	const servicesHero = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "Plumbing and septic services for Santa Cruz County.",
			indexKind: "service",
			title: "Plumbing & Septic Services",
			variant: "index",
		}),
	)
	assert.ok(servicesHero.includes(freeQuoteCtaLabel), servicesHero)
	assert.ok(servicesHero.includes(`href="${freeQuoteHref}"`), servicesHero)
	assert.ok(
		servicesHero.includes(`href="${siteConfig.phoneHref}"`),
		servicesHero,
	)
	assert.doesNotMatch(servicesHero, /Check your town/)
	assert.ok(servicesHero.includes("/service-areas"), servicesHero)

	const aboutHero = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "Family-owned plumbing and septic in Santa Cruz County.",
			title: "About Us",
			variant: "page",
		}),
	)
	const quoteIndex = aboutHero.indexOf(freeQuoteCtaLabel)
	const callIndex = aboutHero.indexOf(`href="${siteConfig.phoneHref}"`)
	assert.ok(quoteIndex !== -1 && callIndex !== -1, aboutHero)
	assert.ok(
		quoteIndex < callIndex,
		"quote CTA should come before the call button",
	)

	const contactHero = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "Family-owned plumbing and septic in Santa Cruz County.",
			title: "Contact Us",
			variant: "page",
		}),
	)
	assert.ok(contactHero.includes(freeQuoteCtaLabel), contactHero)
	assert.ok(contactHero.includes(`href="${freeQuoteHref}"`), contactHero)
	assert.ok(contactHero.includes(`href="${siteConfig.phoneHref}"`), contactHero)
	assert.ok(
		contactHero.indexOf(freeQuoteCtaLabel) <
			contactHero.indexOf(`href="${siteConfig.phoneHref}"`),
		contactHero,
	)

	const contactQuoteHero = renderToStaticMarkup(
		createElement(ContentHero, {
			compact: true,
			description: "Family-owned plumbing and septic in Santa Cruz County.",
			showActions: false,
			title: "Contact Us",
			variant: "page",
		}),
	)
	assert.equal(contactQuoteHero.includes(freeQuoteCtaLabel), false)
	assert.ok(contactQuoteHero.includes("pt-7"), contactQuoteHero)
})

test("service and town heroes show Call and Free Quote without JavaScript", () => {
	const serviceHero = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "Drain cleaning for Santa Cruz County homes.",
			title: "Drain Cleaning in Santa Cruz County",
			variant: "service",
		}),
	)
	assert.ok(serviceHero.includes(`href="${siteConfig.phoneHref}"`), serviceHero)
	assert.ok(serviceHero.includes(`href="${freeQuoteHref}"`), serviceHero)
	assert.ok(serviceHero.includes(freeQuoteCtaLabel), serviceHero)
	assert.ok(
		serviceHero.includes(`CSLB #${siteConfig.licenseNumber}`),
		serviceHero,
	)
	assert.ok(serviceHero.includes("C-36 &amp; C-42"), serviceHero)
	assert.ok(serviceHero.includes("Mon to Fri 9 to 5"), serviceHero)

	const townHero = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "Plumbing and septic for Felton, CA.",
			title: "Felton, CA Plumbing & Septic Services",
			variant: "page",
		}),
	)
	assert.ok(townHero.includes(`href="${siteConfig.phoneHref}"`), townHero)
	assert.ok(townHero.includes(`href="${freeQuoteHref}"`), townHero)
	assert.ok(townHero.includes(freeQuoteCtaLabel), townHero)

	const endCta = renderToStaticMarkup(
		createElement(ContentConversionCta, {
			conversion: normalizeConversion(null, {
				slug: "drain-cleaning",
				title: "Drain Cleaning in Santa Cruz County",
				description: "Drain cleaning for Santa Cruz County homes.",
			}),
		}),
	)
	assert.ok(endCta.includes(`href="${siteConfig.phoneHref}"`), endCta)
	assert.ok(endCta.includes(`href="${freeQuoteHref}"`), endCta)
	assert.ok(endCta.includes(freeQuoteCtaLabel), endCta)
})

test("theme boot script does not toggle color scheme on a bare letter d", () => {
	const src = fs.readFileSync("components/theme-script.tsx", "utf8")
	assert.doesNotMatch(src, /addEventListener\("keydown"/)
	assert.doesNotMatch(src, /e\.key.*["']d["']/)
})

test("town hubs keep nearby towns, services, and a quote path", () => {
	const html = renderToStaticMarkup(
		createElement(TownPageLinks, {
			pathname: "/service-area/felton-ca-plumbing-septic-services",
		}),
	)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
	assert.ok(html.includes("/service-offerings/drain-cleaning"), html)
})

test("town hubs do not share a copy-paste typical-jobs sentence", () => {
	const files = fs.readdirSync(townDir).filter((name) => name.endsWith(".md"))
	const typical = files.flatMap((file) => {
		const body = splitFrontmatter(
			fs.readFileSync(path.join(townDir, file), "utf8"),
		).body
		return [...body.matchAll(/^Typical .+ jobs include .+$/gm)].map(
			(match) => match[0]!,
		)
	})
	assert.equal(new Set(typical).size, typical.length, typical.join("\n"))
	assert.equal(
		typical.filter((line) =>
			/drain cleaning.*leak detection.*water heater installation.*engineered septic installation/i.test(
				line,
			),
		).length,
		0,
		typical.join("\n"),
	)
})

test("septic service copy does not claim Wade's designs the system", () => {
	const files = fs
		.readdirSync(servicesDir)
		.filter((name) => name.endsWith(".md"))
	for (const file of files) {
		const { frontmatter, body } = splitFrontmatter(
			fs.readFileSync(path.join(servicesDir, file), "utf8"),
		)
		if (categoryOf(frontmatter) !== "Septic") continue
		assert.doesNotMatch(body, /\bWe design\b/i, file)
		assert.doesNotMatch(
			body,
			/Our team secures all necessary permits and designs/i,
			file,
		)
		assert.doesNotMatch(body, /^[-*]\s+System design tailored/im, file)
	}
})

test("town pages keep a visible call path and free quote in the markdown", () => {
	const files = fs.readdirSync(townDir).filter((name) => name.endsWith(".md"))
	assert.equal(files.length, serviceAreaLocations.length)
	for (const file of files) {
		const body = splitFrontmatter(
			fs.readFileSync(path.join(townDir, file), "utf8"),
		).body
		assert.match(body, /831\.225\.4344/, file)
		assert.match(body, /Get a Free Quote|Quotes are free/i, file)
		for (const match of body.matchAll(/\[Get a Free Quote\]\(([^)]+)\)/g)) {
			assert.equal(
				match[1],
				freeQuoteHref,
				`${file}: Get a Free Quote should deep-link to ${freeQuoteHref}`,
			)
		}
		assert.doesNotMatch(body, /750 to 1,500 gallons|fifteen years/)
		assert.doesNotMatch(
			body,
			/Satisfaction guaranteed|Since 2005|Fast response/,
		)
		assert.doesNotMatch(body, /24\s*\/\s*7|\bemergenc(?:y|ies)\b/i, file)
	}
})

test("Get a Free Quote markdown links deep-link to the contact form", () => {
	function walk(dir: string) {
		for (const name of fs.readdirSync(dir)) {
			const full = path.join(dir, name)
			if (fs.statSync(full).isDirectory()) {
				walk(full)
				continue
			}
			if (!name.endsWith(".md")) continue
			const body = fs.readFileSync(full, "utf8")
			for (const match of body.matchAll(
				/\[(?:Get a Free Quote|Request service)\]\(([^)]+)\)/g,
			)) {
				assert.equal(
					match[1],
					freeQuoteHref,
					`${full}: quote CTA should deep-link to ${freeQuoteHref}`,
				)
			}
		}
	}
	walk("content")
})

test("FAQ page answers are direct and match FAQPage pairs", () => {
	const raw = fs.readFileSync("content/pages/faq.md", "utf8")
	const body = splitFrontmatter(raw).body
	const pairs = extractFaqPairs(body)
	assert.ok(
		pairs.length >= 8,
		`expected several FAQ pairs, got ${pairs.length}`,
	)
	for (const pair of pairs) {
		assert.ok(pair.question.endsWith("?"), pair.question)
		assert.match(body, new RegExp(`^### ${escapeRegExp(pair.question)}$`, "m"))
		assert.ok(pair.answer.length > 20, pair.question)
		assert.doesNotMatch(
			pair.answer,
			/Satisfaction guaranteed|Since 2005|Fast response/,
		)
		assert.doesNotMatch(pair.answer, /24\s*\/\s*7|\bemergenc(?:y|ies)\b/i)
		assert.doesNotMatch(pair.question, /\bquickly\b|\bfast response\b/i)
	}
	const pumping = pairs.find((pair) => /pump septic tanks/i.test(pair.question))
	assert.ok(pumping, "FAQ should say whether Wade's pumps tanks")
	assert.match(pumping.answer, /^No\./)
	const interval = pairs.find((pair) =>
		/how often should I pump/i.test(pair.question),
	)
	assert.ok(interval, "FAQ should attribute pumping intervals")
	assert.match(interval.answer, /EPA/)
	assert.match(interval.answer, /5 to 10 years/)
	assert.match(interval.answer, /does not pump/)
	assert.doesNotMatch(interval.answer, /^Most homes pump/)
	const hours = pairs.find((pair) => /business hours/i.test(pair.question))
	assert.ok(hours, "FAQ should state office hours")
	assert.match(hours.answer, /Monday to Friday, 9:00 AM to 5:00 PM/)
	const permit = pairs.find((pair) =>
		/need a permit to install a septic system/i.test(pair.question),
	)
	assert.ok(
		permit,
		"FAQ should answer the Santa Cruz County septic permit question",
	)
	assert.match(permit.answer, /^Yes\./)
	assert.match(permit.answer, /sewage disposal permit/)
	const heater = pairs.find((pair) =>
		/who installs water heaters/i.test(pair.question),
	)
	assert.ok(heater, "FAQ should say who installs water heaters")
	assert.match(heater.answer, /tank and tankless/)
	const heaterPermit = pairs.find((pair) =>
		/need a permit to replace a water heater/i.test(pair.question),
	)
	assert.ok(heaterPermit, "FAQ should answer the water heater permit question")
	assert.match(
		heaterPermit.answer,
		/plumbing permit is required to replace a water heater/,
	)
	const drain = pairs.find((pair) =>
		/who does drain cleaning/i.test(pair.question),
	)
	assert.ok(drain, "FAQ should say who does drain cleaning")
	assert.match(drain.answer, /slow sinks, tubs, toilets, and main lines/)
	const drainPermit = pairs.find((pair) =>
		/need a permit to clear a clogged drain/i.test(pair.question),
	)
	assert.ok(drainPermit, "FAQ should answer the drain-cleaning permit question")
	assert.match(drainPermit.answer, /not a pipe replacement/)
	const hydro = pairs.find((pair) =>
		/who does hydro jetting/i.test(pair.question),
	)
	assert.ok(hydro, "FAQ should say who does hydro jetting")
	assert.match(hydro.answer, /hydro jets drain and sewer lines/)
	const hydroPermit = pairs.find((pair) =>
		/need a permit to hydro jet a drain/i.test(pair.question),
	)
	assert.ok(hydroPermit, "FAQ should answer the hydro-jetting permit question")
	assert.match(hydroPermit.answer, /not a pipe replacement/)
	const leak = pairs.find((pair) =>
		/who does leak detection/i.test(pair.question),
	)
	assert.ok(leak, "FAQ should say who does leak detection")
	assert.match(leak.answer, /hidden plumbing leaks/)
	const leakPermit = pairs.find((pair) =>
		/need a permit to find or fix a leak/i.test(pair.question),
	)
	assert.ok(leakPermit, "FAQ should answer the leak-detection permit question")
	assert.match(leakPermit.answer, /locating work, not a pipe replacement/)
	const pipe = pairs.find((pair) =>
		/who does pipe repair and replacement/i.test(pair.question),
	)
	assert.ok(pipe, "FAQ should say who does pipe repair and replacement")
	assert.match(pipe.answer, /repairs failed pipe sections and repipes/)
	const pipePermit = pairs.find((pair) =>
		/need a permit to repair or replace pipes/i.test(pair.question),
	)
	assert.ok(pipePermit, "FAQ should answer the pipe-repair permit question")
	assert.match(pipePermit.answer, /whole-house repipe needs a permit/)
	const engineered = pairs.find((pair) =>
		/who installs engineered septic systems/i.test(pair.question),
	)
	assert.ok(engineered, "FAQ should say who installs engineered septic systems")
	assert.match(engineered.answer, /enhanced or alternative/)
	const engineeredWhen = pairs.find((pair) =>
		/when is an engineered septic system needed/i.test(pair.question),
	)
	assert.ok(
		engineeredWhen,
		"FAQ should answer when an engineered septic system is needed",
	)
	assert.match(engineeredWhen.answer, /cannot meet county standards/)
	const tankRepair = pairs.find((pair) =>
		/who repairs and replaces septic tanks/i.test(pair.question),
	)
	assert.ok(tankRepair, "FAQ should say who repairs and replaces septic tanks")
	assert.match(tankRepair.answer, /baffle, lid, or sanitary tee/)
	const tankPermit = pairs.find((pair) =>
		/need a permit to repair or replace a septic tank/i.test(pair.question),
	)
	assert.ok(tankPermit, "FAQ should answer the septic tank permit question")
	assert.match(tankPermit.answer, /minor maintenance/)
	const trenchless = pairs.find((pair) =>
		/who does trenchless sewer line replacement/i.test(pair.question),
	)
	assert.ok(trenchless, "FAQ should say who does trenchless sewer replacement")
	assert.match(trenchless.answer, /pipe bursting or lining/)
	const trenchlessPermit = pairs.find((pair) =>
		/need a permit to replace a sewer line/i.test(pair.question),
	)
	assert.ok(
		trenchlessPermit,
		"FAQ should answer the sewer replacement permit question",
	)
	assert.match(trenchlessPermit.answer, /drainage piping is installed/)
	const waterLine = pairs.find((pair) =>
		/who does water line repair/i.test(pair.question),
	)
	assert.ok(waterLine, "FAQ should say who does water line repair")
	assert.match(waterLine.answer, /meter or well/)
	const waterLinePermit = pairs.find((pair) =>
		/need a permit to replace a water line/i.test(pair.question),
	)
	assert.ok(waterLinePermit, "FAQ should answer the water line permit question")
	assert.match(
		waterLinePermit.answer,
		/Replacing the service line needs a permit/,
	)
	const toilet = pairs.find((pair) =>
		/who does toilet repair/i.test(pair.question),
	)
	assert.ok(toilet, "FAQ should say who does toilet repair")
	assert.match(toilet.answer, /running, leaking, and clogged toilets/)
	const toiletPermit = pairs.find((pair) =>
		/need a permit to repair or replace a toilet/i.test(pair.question),
	)
	assert.ok(toiletPermit, "FAQ should answer the toilet permit question")
	assert.match(toiletPermit.answer, /fixture replacement/)
	const gas = pairs.find((pair) =>
		/who does gas line repair/i.test(pair.question),
	)
	assert.ok(gas, "FAQ should say who does gas line repair")
	assert.match(gas.answer, /house-side natural gas and propane/)
	const gasPermit = pairs.find((pair) =>
		/need a permit to repair a gas line/i.test(pair.question),
	)
	assert.ok(gasPermit, "FAQ should answer the gas line permit question")
	assert.match(gasPermit.answer, /gas piping is installed/)
	const inspect = pairs.find((pair) =>
		/who inspects septic tanks/i.test(pair.question),
	)
	assert.ok(inspect, "FAQ should say who inspects septic tanks")
	assert.match(inspect.answer, /with your engineer/)
	const saleReport = pairs.find((pair) =>
		/same as the county sale pumping report/i.test(pair.question),
	)
	assert.ok(saleReport, "FAQ should split inspection from the hauler report")
	assert.match(saleReport.answer, /registered liquid waste hauler/)
	const camera = pairs.find((pair) =>
		/who does sewer camera inspection/i.test(pair.question),
	)
	assert.ok(camera, "FAQ should say who does sewer camera inspection")
	assert.match(camera.answer, /cameras building sewers/)
	const cameraPermit = pairs.find((pair) =>
		/need a permit to camera a sewer line/i.test(pair.question),
	)
	assert.ok(cameraPermit, "FAQ should answer the camera permit question")
	assert.match(cameraPermit.answer, /not a pipe replacement/)
	const tankless = pairs.find((pair) =>
		/who installs tankless water heaters/i.test(pair.question),
	)
	assert.ok(tankless, "FAQ should say who installs tankless water heaters")
	assert.match(tankless.answer, /tankless water heater installation/)
	const tanklessPermit = pairs.find((pair) =>
		/need a permit to install a tankless water heater/i.test(pair.question),
	)
	assert.ok(tanklessPermit, "FAQ should answer the tankless permit question")
	assert.match(
		tanklessPermit.answer,
		/plumbing permit is required to replace a water heater/,
	)
	const shower = pairs.find((pair) =>
		/who does shower repair/i.test(pair.question),
	)
	assert.ok(shower, "FAQ should say who does shower repair")
	assert.match(shower.answer, /shower installation and repair/)
	const showerPermit = pairs.find((pair) =>
		/need a permit to repair or replace a shower/i.test(pair.question),
	)
	assert.ok(showerPermit, "FAQ should answer the shower permit question")
	assert.match(showerPermit.answer, /fixture leak repair/)
	const fixture = pairs.find((pair) =>
		/who installs plumbing fixtures/i.test(pair.question),
	)
	assert.ok(fixture, "FAQ should say who installs plumbing fixtures")
	assert.match(fixture.answer, /fixture installation/)
	const fixturePermit = pairs.find((pair) =>
		/need a permit to install a plumbing fixture/i.test(pair.question),
	)
	assert.ok(fixturePermit, "FAQ should answer the fixture permit question")
	assert.match(fixturePermit.answer, /when a fixture is installed/)
	const sump = pairs.find((pair) =>
		/who installs sump pumps/i.test(pair.question),
	)
	assert.ok(sump, "FAQ should say who installs sump pumps")
	assert.match(sump.answer, /sump pump installation/)
	const sumpPermit = pairs.find((pair) =>
		/need a permit to install a sump pump/i.test(pair.question),
	)
	assert.ok(sumpPermit, "FAQ should answer the sump permit question")
	assert.match(sumpPermit.answer, /drainage piping is installed/)
	const disposal = pairs.find((pair) =>
		/who installs garbage disposals/i.test(pair.question),
	)
	assert.ok(disposal, "FAQ should say who installs garbage disposals")
	assert.match(disposal.answer, /garbage disposal installation/)
	const disposalPermit = pairs.find((pair) =>
		/need a permit to install a garbage disposal/i.test(pair.question),
	)
	assert.ok(disposalPermit, "FAQ should answer the disposal permit question")
	assert.match(disposalPermit.answer, /fixture work/)
	const commercial = pairs.find((pair) =>
		/who does commercial drain cleaning/i.test(pair.question),
	)
	assert.ok(commercial, "FAQ should say who does commercial drain cleaning")
	assert.match(commercial.answer, /commercial drain cleaning/)
	const commercialPermit = pairs.find((pair) =>
		/need a permit to clear a commercial drain/i.test(pair.question),
	)
	assert.ok(
		commercialPermit,
		"FAQ should answer the commercial drain permit question",
	)
	assert.match(commercialPermit.answer, /not a pipe replacement/)
	const grease = pairs.find((pair) =>
		/who cleans grease traps/i.test(pair.question),
	)
	assert.ok(grease, "FAQ should say who cleans grease traps")
	assert.match(grease.answer, /grease trap cleaning/)
	const greasePermit = pairs.find((pair) =>
		/need a permit to clean a grease trap/i.test(pair.question),
	)
	assert.ok(greasePermit, "FAQ should answer the grease trap permit question")
	assert.match(greasePermit.answer, /not a pipe replacement/)
	const filtration = pairs.find((pair) =>
		/who installs water filtration systems/i.test(pair.question),
	)
	assert.ok(filtration, "FAQ should say who installs water filtration")
	assert.match(filtration.answer, /water filtration system installation/)
	const filtrationPermit = pairs.find((pair) =>
		/need a permit to install a water filter/i.test(pair.question),
	)
	assert.ok(
		filtrationPermit,
		"FAQ should answer the water filter permit question",
	)
	assert.match(filtrationPermit.answer, /treating equipment is installed/)
	const backflow = pairs.find((pair) =>
		/who tests backflow prevention assemblies/i.test(pair.question),
	)
	assert.ok(backflow, "FAQ should say who tests backflow assemblies")
	assert.match(backflow.answer, /backflow prevention testing/)
	const backflowPermit = pairs.find((pair) =>
		/need a permit to test a backflow assembly/i.test(pair.question),
	)
	assert.ok(backflowPermit, "FAQ should answer the backflow permit question")
	assert.match(backflowPermit.answer, /not a pipe replacement/)
	const drainLine = pairs.find((pair) =>
		/who does drain line inspections/i.test(pair.question),
	)
	assert.ok(drainLine, "FAQ should say who does drain line inspections")
	assert.match(drainLine.answer, /drain line inspection/)
	const drainLinePermit = pairs.find((pair) =>
		/need a permit to camera a drain line/i.test(pair.question),
	)
	assert.ok(drainLinePermit, "FAQ should answer the drain line permit question")
	assert.match(drainLinePermit.answer, /not a pipe replacement/)
	const upgrade = pairs.find((pair) =>
		/who installs septic system upgrades/i.test(pair.question),
	)
	assert.ok(upgrade, "FAQ should say who installs septic upgrades")
	assert.match(upgrade.answer, /septic system upgrades/)
	const upgradePermit = pairs.find((pair) =>
		/need a permit to upgrade a septic system/i.test(pair.question),
	)
	assert.ok(
		upgradePermit,
		"FAQ should answer the septic upgrade permit question",
	)
	assert.match(upgradePermit.answer, /sewage disposal permit/)
	const leach = pairs.find((pair) =>
		/who repairs leach fields/i.test(pair.question),
	)
	assert.ok(leach, "FAQ should say who repairs leach fields")
	assert.match(leach.answer, /septic leach field repair/)
	const leachPermit = pairs.find((pair) =>
		/need a permit to repair or replace a leach field/i.test(pair.question),
	)
	assert.ok(leachPermit, "FAQ should answer the leach field permit question")
	assert.match(leachPermit.answer, /sewage disposal permit/)
})

test("About Us quote answers use call or email, not the hidden contact form", () => {
	const raw = fs.readFileSync("content/pages/about-us.md", "utf8")
	const body = splitFrontmatter(raw).body
	const pairs = extractFaqPairs(body)
	assert.ok(
		pairs.length >= 8,
		`expected several About Us FAQs, got ${pairs.length}`,
	)
	for (const pair of pairs) {
		assert.doesNotMatch(pair.answer, /contact page/i)
		assert.doesNotMatch(pair.answer, advertisedQuoteFormCopy)
		assert.doesNotMatch(
			pair.answer,
			/Satisfaction guaranteed|Since 2005|Fast response/,
		)
	}
	const quote = pairs.find((pair) => /charge for a quote/i.test(pair.question))
	assert.ok(quote, "About Us should say quotes are free")
	assert.match(quote.answer, /Quotes are free/)
	assert.match(quote.answer, /831\.225\.4344/)
	assert.match(quote.answer, /support@wadesinc\.io/)
	const permit = pairs.find((pair) => /need a permit/i.test(pair.question))
	assert.ok(permit, "About Us should answer the septic permit question")
	assert.match(permit.answer, /sewage disposal permit/)
})

test("town conversion bands do not leave Quotes are free colon after stripping the quote link", () => {
	const files = fs.readdirSync(townDir).filter((name) => name.endsWith(".md"))
	assert.ok(files.length > 0)
	for (const file of files) {
		const raw = fs.readFileSync(path.join(townDir, file), "utf8")
		const { body } = splitFrontmatter(raw)
		const { conversion } = extractContentConversion(body, {
			description: "Plumbing and septic services.",
			slug: `service-area/${file.replace(/\.md$/, "")}`,
			title: file.replace(/\.md$/, ""),
		})
		assert.doesNotMatch(
			conversion.description,
			/Quotes are free:/,
			`${file}: ${conversion.description}`,
		)
	}
})

function escapeRegExp(value: string) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
