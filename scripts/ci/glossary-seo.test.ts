import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

import { glossaryHubs, glossaryIndex } from "../../lib/glossary/hubs"
import {
	GLOSSARY_INDEX_IMAGE_ALT,
	GLOSSARY_PLUMBING_IMAGE_ALT,
	GLOSSARY_SEPTIC_IMAGE_ALT,
	glossaryTermImageAlt,
} from "../../lib/glossary/image-alts"
import { plumbingTerms } from "../../lib/glossary/plumbing-terms"
import {
	glossaryHubCollectionJsonLd,
	glossaryIndexCollectionJsonLd,
	glossaryTermSetId,
	withGlossaryTermSetLinks,
} from "../../lib/glossary/schema"
import { septicTerms } from "../../lib/glossary/septic-terms"
import {
	glossaryWalkthroughLinks,
	glossaryWalkthroughsFor,
	isLeaksAndLogicArticlePath,
	plumbingWalkthroughSlugs,
} from "../../lib/glossary/walkthroughs"
import { leaksAndLogicEpisodes } from "../../lib/leaks-and-logic"
import {
	TITLE_MAX,
	TITLE_SUFFIX,
	businessId,
	definedTermSetJsonLd,
	documentTitle,
	websiteId,
} from "../../lib/seo"
import { siteConfig } from "../../lib/site"
import { jsonLdRequiredFieldIssues } from "./json-ld-validate"

const GENERIC_INDEX_ALT = "Professional plumbing workmanship"
const BANNED_CLAIMS = /Satisfaction guaranteed|Since 2005|Fast response/
const EMERGENCY = /24\s*\/\s*7|\bemergenc(?:y|ies)\b/i
const PRICE = /\$\s*\d|\bprice range\b|\bstarting at\b|\bas low as\b/i

function renderedTitle(title: string) {
	const meta = documentTitle(title)
	if (typeof meta === "string") return `${meta}${TITLE_SUFFIX}`
	if (meta && typeof meta === "object" && "absolute" in meta)
		return String(meta.absolute)
	return title
}

function termCopy(term: (typeof plumbingTerms)[number]) {
	const guides = (term.relatedGuides ?? [])
		.map((guide) => `${guide.lead} ${guide.title} ${guide.href}`)
		.join(" ")
	return [
		term.term,
		term.alsoKnownAs?.join(" ") ?? "",
		term.shortDefinition,
		term.definition,
		term.localContext,
		term.homeownerTip,
		guides,
	].join("\n")
}

function impliesWadesPumpsTanks(text: string) {
	if (!/wade'?s/i.test(text)) return false
	if (!/\bpump(?:s|ing|ed)?\b/i.test(text)) return false
	return !/does not pump|do not pump|not pump tanks/i.test(text)
}

test("glossary index and hub SERP titles name Santa Cruz County and fit 60 characters", () => {
	const titles = {
		index: glossaryIndex.title,
		plumbing: glossaryHubs.plumbing.metaTitle,
		septic: glossaryHubs.septic.metaTitle,
	}
	for (const [label, title] of Object.entries(titles)) {
		assert.match(title, /Santa Cruz County/, label)
		const serped = renderedTitle(title)
		assert.ok(
			serped.length <= TITLE_MAX,
			`${label}: rendered title is ${serped.length} characters: ${serped}`,
		)
		assert.doesNotMatch(title, BANNED_CLAIMS)
		assert.doesNotMatch(title, EMERGENCY)
	}
	assert.match(glossaryIndex.description, /Santa Cruz County/)
	assert.match(glossaryHubs.plumbing.description, /Santa Cruz County/)
	assert.match(glossaryHubs.septic.description, /Santa Cruz County/)
})

test("septic glossary hub intro states installs, repairs, engineers, and no pumping", () => {
	const intro = glossaryHubs.septic.intro.join(" ")
	assert.match(intro, /conventional/i)
	assert.match(intro, /engineered/i)
	assert.match(intro, /engineer/i)
	assert.match(intro, /inspect/i)
	assert.match(intro, /repair/i)
	assert.match(intro, /does not pump tanks/i)
	assert.doesNotMatch(intro, /we pump|pumping as a service/i)
})

test("/glossary CollectionPage JSON-LD lists hubs and points at DefinedTermSet nodes", () => {
	const node = glossaryIndexCollectionJsonLd({
		name: glossaryIndex.title,
		description: glossaryIndex.description,
		hubs: [
			{ topic: "plumbing", name: glossaryHubs.plumbing.title },
			{ topic: "septic", name: glossaryHubs.septic.title },
		],
	})
	assert.equal(node["@type"], "CollectionPage")
	assert.equal(node["@id"], `${siteConfig.url}/glossary#webpage`)
	assert.deepEqual(node.isPartOf, { "@id": websiteId })
	assert.deepEqual(node.about, { "@id": businessId })
	assert.deepEqual(node.publisher, { "@id": businessId })
	assert.equal(node.about["@id"], `${siteConfig.url}/#business`)
	assert.equal(node.mainEntity["@type"], "ItemList")
	assert.equal(node.mainEntity.numberOfItems, 2)
	assert.deepEqual(
		node.mainEntity.itemListElement.map((item: { url: string }) => item.url),
		[
			`${siteConfig.url}/glossary/plumbing`,
			`${siteConfig.url}/glossary/septic`,
		],
	)
	assert.deepEqual(jsonLdRequiredFieldIssues(node), [])
	assert.equal(node.hasPart.length, 2)
	for (const [index, topic] of (["plumbing", "septic"] as const).entries()) {
		const part = node.hasPart[index]
		assert.equal(part["@type"], "DefinedTermSet", topic)
		assert.equal(part["@id"], glossaryTermSetId(topic), topic)
		assert.equal(part["@id"], `${siteConfig.url}/glossary/${topic}#termset`)
		assert.equal(part.url, `${siteConfig.url}/glossary/${topic}`)
	}

	const hubPage = glossaryHubCollectionJsonLd({
		name: glossaryHubs.plumbing.metaTitle,
		description: glossaryHubs.plumbing.description,
		topic: "plumbing",
		terms: plumbingTerms.map((term) => ({
			name: term.term,
			path: `/glossary/plumbing/${term.slug}`,
		})),
	})
	assert.equal(hubPage["@type"], "CollectionPage")
	assert.equal(hubPage["@id"], `${siteConfig.url}/glossary/plumbing#webpage`)
	assert.equal(hubPage.mainEntity["@type"], "ItemList")
	assert.equal(hubPage.mainEntity.numberOfItems, plumbingTerms.length)
	const firstPlumbing = plumbingTerms[0]
	assert.ok(firstPlumbing)
	assert.equal(
		hubPage.mainEntity.itemListElement[0].url,
		`${siteConfig.url}/glossary/plumbing/${firstPlumbing.slug}`,
	)
	assert.deepEqual(hubPage.hasPart, { "@id": glossaryTermSetId("plumbing") })
	assert.deepEqual(hubPage.isPartOf, { "@id": websiteId })
	assert.deepEqual(hubPage.about, { "@id": businessId })
	assert.deepEqual(hubPage.publisher, { "@id": businessId })
	assert.deepEqual(jsonLdRequiredFieldIssues(hubPage), [])

	const septicHub = glossaryHubCollectionJsonLd({
		name: glossaryHubs.septic.metaTitle,
		description: glossaryHubs.septic.description,
		topic: "septic",
		terms: septicTerms.map((term) => ({
			name: term.term,
			path: `/glossary/septic/${term.slug}`,
		})),
	})
	assert.equal(septicHub.mainEntity["@type"], "ItemList")
	assert.equal(septicHub.mainEntity.numberOfItems, septicTerms.length)
	assert.deepEqual(septicHub.hasPart, { "@id": glossaryTermSetId("septic") })
	assert.deepEqual(jsonLdRequiredFieldIssues(septicHub), [])

	const helper = definedTermSetJsonLd({
		name: glossaryHubs.plumbing.title,
		description: glossaryHubs.plumbing.description,
		url: "/glossary/plumbing",
		terms: [
			{ name: "PRV", description: "Pressure reducing valve.", url: "/x" },
		],
	})
	assert.equal(
		(helper as { "@id"?: string })["@id"],
		undefined,
		"definedTermSetJsonLd still emits no @id; hubs attach #termset",
	)
	const linked = withGlossaryTermSetLinks(helper, "plumbing")
	assert.equal(linked["@id"], glossaryTermSetId("plumbing"))
	assert.deepEqual(linked.isPartOf, { "@id": websiteId })
	assert.deepEqual(linked.about, { "@id": businessId })
	assert.deepEqual(linked.publisher, { "@id": businessId })

	const indexSource = fs.readFileSync(
		"src/routes/_site/glossary/index.tsx",
		"utf8",
	)
	assert.match(indexSource, /glossaryIndexCollectionJsonLd/)
	assert.match(indexSource, /breadcrumbs=\{/)
	assert.match(indexSource, /GLOSSARY_INDEX_IMAGE_ALT/)
	assert.doesNotMatch(indexSource, /Professional plumbing workmanship/)

	const hubSource = fs.readFileSync("components/glossary-hub.tsx", "utf8")
	assert.match(hubSource, /glossaryHubCollectionJsonLd/)
	assert.match(hubSource, /withGlossaryTermSetLinks/)
	assert.doesNotMatch(
		hubSource,
		/mainEntity:\s*\{\s*"@id":\s*glossaryTermSetId/,
	)
})

test("glossary index and term pages use descriptive Santa Cruz County alt text", () => {
	assert.notEqual(GLOSSARY_INDEX_IMAGE_ALT, GENERIC_INDEX_ALT)
	assert.match(GLOSSARY_INDEX_IMAGE_ALT, /Santa Cruz County/)
	assert.match(GLOSSARY_INDEX_IMAGE_ALT, /valve/i)
	assert.ok(GLOSSARY_INDEX_IMAGE_ALT.length >= 24)
	assert.match(GLOSSARY_PLUMBING_IMAGE_ALT, /Santa Cruz County/)
	assert.match(GLOSSARY_SEPTIC_IMAGE_ALT, /Santa Cruz County/)
	assert.notEqual(GLOSSARY_PLUMBING_IMAGE_ALT, GLOSSARY_SEPTIC_IMAGE_ALT)

	const plumbingAlt = glossaryTermImageAlt("plumbing", "P-Trap")
	const septicAlt = glossaryTermImageAlt("septic", "Drain Field")
	assert.match(plumbingAlt, /Santa Cruz County/)
	assert.match(plumbingAlt, /P-Trap/)
	assert.match(septicAlt, /Santa Cruz County/)
	assert.match(septicAlt, /Drain Field/)
	assert.notEqual(plumbingAlt, septicAlt)
	assert.match(plumbingAlt, /plumbing/i)
	assert.match(septicAlt, /septic/i)

	const termPage = fs.readFileSync("components/glossary-term-page.tsx", "utf8")
	assert.match(termPage, /glossaryTermImageAlt\(topic, term\.term\)/)
	assert.doesNotMatch(termPage, /imageAlt=\{term\.term\}/)
	assert.match(termPage, /Watch the Leaks & Logic walkthrough/)

	assert.equal(glossaryHubs.plumbing.imageAlt, GLOSSARY_PLUMBING_IMAGE_ALT)
	assert.equal(glossaryHubs.septic.imageAlt, GLOSSARY_SEPTIC_IMAGE_ALT)
})

test("every glossary term passes accuracy guards", () => {
	const all = [
		...plumbingTerms.map((term) => ({ topic: "plumbing" as const, term })),
		...septicTerms.map((term) => ({ topic: "septic" as const, term })),
	]
	assert.equal(plumbingTerms.length, 53)
	assert.equal(septicTerms.length, 43)
	assert.equal(all.length, 96)

	for (const { topic, term } of all) {
		const copy = termCopy(term)
		assert.doesNotMatch(copy, BANNED_CLAIMS, `${topic}/${term.slug}`)
		assert.doesNotMatch(copy, EMERGENCY, `${topic}/${term.slug}`)
		assert.doesNotMatch(copy, PRICE, `${topic}/${term.slug}`)
		assert.equal(
			impliesWadesPumpsTanks(copy),
			false,
			`${topic}/${term.slug} implies Wade's pumps tanks`,
		)
	}

	const hubCopy = [
		glossaryIndex.description,
		glossaryHubs.plumbing.description,
		...glossaryHubs.plumbing.intro,
		glossaryHubs.septic.description,
		...glossaryHubs.septic.intro,
	].join("\n")
	assert.doesNotMatch(hubCopy, BANNED_CLAIMS)
	assert.doesNotMatch(hubCopy, EMERGENCY)
	assert.doesNotMatch(hubCopy, PRICE)
	assert.equal(impliesWadesPumpsTanks(hubCopy), false)
})

test("glossary to Leaks & Logic cross-links match published episodes", () => {
	const published = new Set(
		leaksAndLogicEpisodes.map((episode) => episode.slug),
	)
	const links = glossaryWalkthroughLinks()
	assert.ok(links.length > 0)
	for (const link of links) {
		assert.ok(
			published.has(link.episodeSlug),
			`${link.termSlug} points at unknown episode ${link.episodeSlug}`,
		)
		assert.equal(link.href, `/${link.episodeSlug}`)
		const episodes = glossaryWalkthroughsFor(link.topic, link.termSlug)
		assert.ok(
			episodes.some((episode) => episode.slug === link.episodeSlug),
			link.termSlug,
		)
	}

	assert.deepEqual(plumbingWalkthroughSlugs["vacuum-breaker"], [
		"how-a-hose-bibb-vacuum-breaker-works",
	])
	assert.deepEqual(plumbingWalkthroughSlugs["hose-bib"], [
		"how-a-hose-bibb-vacuum-breaker-works",
		"low-water-pressure-vs-low-flow-gauge-and-bucket",
	])
	assert.deepEqual(plumbingWalkthroughSlugs.prv, [
		"how-a-pressure-reducing-valve-works",
		"low-water-pressure-vs-low-flow-gauge-and-bucket",
	])
	assert.deepEqual(plumbingWalkthroughSlugs["faucet-aerator"], [
		"low-water-pressure-vs-low-flow-gauge-and-bucket",
	])
	assert.deepEqual(plumbingWalkthroughSlugs["shower-valve"], [
		"low-water-pressure-vs-low-flow-gauge-and-bucket",
	])
	assert.deepEqual(plumbingWalkthroughSlugs["p-trap"], [
		"why-does-my-sink-smell-like-sewer",
	])
	assert.deepEqual(plumbingWalkthroughSlugs["pex-pipe"], [
		"pex-pinhole-leaks-why-a-second-leak-shows-up",
	])
	assert.deepEqual(plumbingWalkthroughSlugs["copper-pipe"], [
		"frozen-pipes-why-they-burst-where-theres-no-ice",
	])
	assert.deepEqual(plumbingWalkthroughSlugs["water-line"], [
		"frozen-pipes-why-they-burst-where-theres-no-ice",
	])

	for (const term of plumbingTerms) {
		for (const guide of term.relatedGuides ?? []) {
			if (!isLeaksAndLogicArticlePath(guide.href)) continue
			const slug = guide.href.replace(/^\//, "")
			assert.ok(published.has(slug), `${term.slug} relatedGuide ${guide.href}`)
			const episode = leaksAndLogicEpisodes.find((item) => item.slug === slug)
			assert.ok(episode)
			assert.equal(guide.title, episode.articleTitle, term.slug)
		}
	}

	for (const term of septicTerms) {
		assert.equal(
			glossaryWalkthroughsFor("septic", term.slug).length,
			0,
			term.slug,
		)
	}
})
