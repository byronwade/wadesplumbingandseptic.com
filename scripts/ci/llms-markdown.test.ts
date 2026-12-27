import assert from "node:assert/strict"
import Module from "node:module"
import test from "node:test"

/*
 * lib/content, lib/sitemap, and markdown-page are Next server modules.
 * Stub runtime-only imports so this check can run under plain tsx.
 */
const load = (
	Module as typeof Module & {
		_load: (
			request: string,
			parent: NodeModule | null,
			isMain: boolean,
		) => unknown
	}
)._load

;(
	Module as typeof Module & {
		_load: (
			request: string,
			parent: NodeModule | null,
			isMain: boolean,
		) => unknown
	}
)._load = function patchedLoad(request, parent, isMain) {
	if (request === "server-only") return {}
	if (request === "next/cache") {
		return {
			cacheLife() {},
			cacheTag() {},
		}
	}
	return load(request, parent, isMain)
}

test("each llms-full file stays under the cap with 100 KB of headroom", async () => {
	const {
		LLMS_FULL_MAX_BYTES,
		LLMS_FULL_MIN_HEADROOM_BYTES,
		llmsFullByteIssues,
		llmsFullFilePaths,
		llmsFullSectionFiles,
	} = await import("../../lib/llms")
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	assert.equal(LLMS_FULL_MAX_BYTES, 1_600_000)
	assert.equal(LLMS_FULL_MIN_HEADROOM_BYTES, 100_000)
	assert.equal(llmsFullSectionFiles.length, 6)
	const corpus = await buildLlmsFullCorpus()
	assert.deepEqual(
		corpus.files.map((file) => file.path),
		llmsFullFilePaths(),
	)
	assert.deepEqual(
		corpus.files.flatMap((file) => llmsFullByteIssues(file.path, file.body)),
		[],
	)
})

test("llms listing helpers keep the first featured URL", async () => {
	const { duplicateLlmsListingHrefs, llmsListingHref, rememberLlmsListings } =
		await import("../../lib/llms")

	assert.equal(
		llmsListingHref(
			"- [Facts](https://www.wadesplumbingandseptic.com/facts.md): Confirmed facts.",
		),
		"https://www.wadesplumbingandseptic.com/facts.md",
	)
	assert.equal(llmsListingHref("Website: https://example.com"), null)

	const listed = new Set<string>()
	assert.deepEqual(
		rememberLlmsListings(
			[
				"- [Glossary](https://www.wadesplumbingandseptic.com/glossary.md)",
				"- [Expert Tips](https://www.wadesplumbingandseptic.com/expert-tips.md)",
			],
			listed,
		),
		[
			"- [Glossary](https://www.wadesplumbingandseptic.com/glossary.md)",
			"- [Expert Tips](https://www.wadesplumbingandseptic.com/expert-tips.md)",
		],
	)
	assert.deepEqual(
		rememberLlmsListings(
			[
				"- [Glossary](https://www.wadesplumbingandseptic.com/glossary.md)",
				"- [Contact](https://www.wadesplumbingandseptic.com/contact.md)",
			],
			listed,
		),
		["- [Contact](https://www.wadesplumbingandseptic.com/contact.md)"],
	)
	assert.deepEqual(
		duplicateLlmsListingHrefs(`## Best guides
- [Glossary](https://www.wadesplumbingandseptic.com/glossary.md)
## Important pages
- [Glossary](https://www.wadesplumbingandseptic.com/glossary.md)
- [Contact](https://www.wadesplumbingandseptic.com/contact.md)
`),
		["https://www.wadesplumbingandseptic.com/glossary.md"],
	)
	assert.deepEqual(
		duplicateLlmsListingHrefs(
			"- [Contact](https://www.wadesplumbingandseptic.com/contact.md)\n",
		),
		[],
	)
})

test("markdown path helpers map home, nested pages, and back again", async () => {
	const { htmlPathnameFromMarkdown, markdownPageUrl, markdownPathname } =
		await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")

	assert.equal(markdownPathname("/"), "/index.md")
	assert.equal(markdownPathname("/facts"), "/facts.md")
	assert.equal(markdownPathname("/facts/"), "/facts.md")
	assert.equal(
		markdownPathname("/service-area/felton/drain-cleaning"),
		"/service-area/felton/drain-cleaning.md",
	)
	assert.equal(markdownPageUrl("/facts"), `${siteConfig.url}/facts.md`)
	assert.equal(htmlPathnameFromMarkdown("/index.md"), "/")
	assert.equal(htmlPathnameFromMarkdown("/facts.md"), "/facts")
	assert.equal(htmlPathnameFromMarkdown("/facts"), "/facts")
	assert.equal(htmlPathnameFromMarkdown("/llms.txt"), "/llms.txt")
})

test("in-page links become markdown URLs; images stay assets", async () => {
	const { agentPageLinks, markdownPageUrl } = await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const converted = agentPageLinks(
		"See [facts](/facts) and [contact](/contact#quote). ![Crew](/images/team/byron-working.webp)",
	)
	assert.ok(converted.includes(`](${markdownPageUrl("/facts")})`))
	assert.ok(converted.includes(`](${markdownPageUrl("/contact")}#quote)`))
	assert.ok(
		converted.includes(`](${siteConfig.url}/images/team/byron-working.webp)`),
	)
})

test("markdown copies exist for every sitemap HTML page", async () => {
	const { markdownForPathname } = await import("../../lib/markdown-page")
	const { markdownPageUrl } = await import("../../lib/llms")
	const { buildSitemapEntries } = await import("../../lib/sitemap")
	const { siteConfig } = await import("../../lib/site")
	const { factsPagePath } = await import("../../lib/public-facts")

	const missing: string[] = []
	for (const entry of await buildSitemapEntries()) {
		const pathname = entry.url.slice(siteConfig.url.length) || "/"
		if (/\.(?:txt|xml|json)$/i.test(pathname)) continue
		const page = await markdownForPathname(pathname)
		if (!page) {
			missing.push(pathname)
			continue
		}
		assert.ok(
			page.body.includes("Source:"),
			`${pathname}: markdown missing Source`,
		)
		assert.ok(page.body.startsWith("# "), `${pathname}: markdown missing H1`)
	}
	assert.deepEqual(missing, [])

	const home = await markdownForPathname("/")
	assert.ok(home?.body.includes(siteConfig.phone))
	assert.ok(home?.body.includes("1087260"))
	assert.ok(home?.body.includes("Slow or clogged drain"))
	assert.ok(
		home?.body.includes(markdownPageUrl("/service-offerings/drain-cleaning")),
		"home markdown must link the drain-cleaning copy",
	)
	assert.ok(home?.body.includes("Septic alarm is going off"))
	assert.ok(
		home?.body.includes(
			markdownPageUrl(
				"/service-offerings/septic-tank-troubleshooting-and-diagnostic-services",
			),
		),
	)
	const facts = await markdownForPathname(factsPagePath)
	assert.ok(facts?.body.includes("Does Wade's pump septic tanks?"))
	const { COMPARE_HUB_PATH, compareGuidePathnames, compareHub } =
		await import("../../lib/compare-guides")
	const compare = await markdownForPathname(COMPARE_HUB_PATH)
	assert.ok(compare)
	assert.ok(compare.body.startsWith(`# ${compareHub.title}`))
	assert.ok(
		compare.body.includes(`Source: ${siteConfig.url}${COMPARE_HUB_PATH}`),
	)
	assert.equal(
		compareGuidePathnames.length,
		8,
		"compare hub should list eight guides",
	)
	for (const pathname of compareGuidePathnames) {
		assert.ok(
			compare.body.includes(markdownPageUrl(pathname)),
			`compare.md missing ${pathname}`,
		)
	}
	const septic = await markdownForPathname(
		"/service-offerings/septic-system-installation",
	)
	assert.ok(septic?.body.includes("Source:"))
	assert.equal(await markdownForPathname("/franchise"), null)
	assert.equal(await markdownForPathname("/thank-you"), null)
	assert.equal(await markdownForPathname("/review"), null)
	assert.equal(await markdownForPathname("../etc/passwd"), null)

	const felton = await markdownForPathname(
		"/service-area/felton-ca-plumbing-septic-services",
	)
	assert.ok(felton)
	assert.ok(felton.body.includes(siteConfig.hours), felton.body)
	assert.ok(
		felton.body.includes("system installation with engineers"),
		felton.body,
	)
	assert.ok(
		felton.body.includes(markdownPageUrl("/service-offerings/drain-cleaning")),
		"town markdown must link core services",
	)
	assert.ok(
		felton.body.includes(
			markdownPageUrl("/service-area/ben-lomond-ca-plumbing-septic-services"),
		),
		"town markdown must link a neighboring town",
	)
	assert.ok(felton.body.includes("Get a Free Quote"), felton.body)
	assert.ok(felton.body.includes("What are Wade's office hours"), felton.body)

	const glossaryTerm = await markdownForPathname(
		"/glossary/septic/advanced-treatment-unit",
	)
	assert.ok(glossaryTerm)
	assert.ok(glossaryTerm.body.includes("[Aerobic Treatment Unit]("))
	assert.ok(
		glossaryTerm.body.includes(
			"[Engineered Septic System Installation in Santa Cruz County](",
		),
	)
	assert.equal(glossaryTerm.body.includes("[aerobic-treatment-unit]("), false)
	assert.equal(
		glossaryTerm.body.includes("[engineered-septic-system-installation]("),
		false,
	)

	const pTrap = await markdownForPathname("/glossary/plumbing/p-trap")
	assert.ok(pTrap)
	assert.ok(
		pTrap.body.includes(
			"[How a P-Trap Can Fail Even When Your Sink Drains Perfectly](",
		),
		pTrap.body,
	)
	const plumbingTrap = await markdownForPathname(
		"/glossary/plumbing/plumbing-trap",
	)
	assert.ok(plumbingTrap)
	assert.ok(
		plumbingTrap.body.includes(
			"[How a P-Trap Can Fail Even When Your Sink Drains Perfectly](",
		),
		plumbingTrap.body,
	)

	const pTrapPost = await markdownForPathname(
		"/how-a-p-trap-can-fail-even-when-your-sink-drains",
	)
	assert.ok(pTrapPost)
	assert.ok(
		pTrapPost.body.includes("https://www.youtube.com/watch?v=X7WK43rkMis"),
	)
	assert.ok(pTrapPost.body.includes("[P-trap]("))
	assert.ok(pTrapPost.body.includes("[plumbing trap]("))

	const frozenPipesPost = await markdownForPathname(
		"/frozen-pipes-why-they-burst-where-theres-no-ice",
	)
	assert.ok(frozenPipesPost)
	assert.ok(
		frozenPipesPost.body.includes(
			"https://www.youtube.com/watch?v=6vpSebms0B0",
		),
	)
	assert.doesNotMatch(frozenPipesPost.body, /QiTK1oCUnjQ/)

	const prvPost = await markdownForPathname(
		"/how-a-pressure-reducing-valve-works",
	)
	assert.ok(prvPost)
	assert.ok(
		prvPost.body.includes("https://www.youtube.com/watch?v=LNaVrshPBxU"),
	)
	assert.ok(prvPost.body.includes("[pressure-reducing valve]("))

	const prvTerm = await markdownForPathname("/glossary/plumbing/prv")
	assert.ok(prvTerm)
	assert.ok(
		prvTerm.body.includes("[How a Pressure-Reducing Valve Works]("),
		prvTerm.body,
	)

	const hoseBibbPost = await markdownForPathname(
		"/how-a-hose-bibb-vacuum-breaker-works",
	)
	assert.ok(hoseBibbPost)
	assert.ok(
		hoseBibbPost.body.includes("https://www.youtube.com/watch?v=RYx1hHk6wVM"),
	)
	assert.ok(hoseBibbPost.body.includes("[vacuum breaker]("))

	const vacuumBreakerTerm = await markdownForPathname(
		"/glossary/plumbing/vacuum-breaker",
	)
	assert.ok(vacuumBreakerTerm)
	assert.ok(
		vacuumBreakerTerm.body.includes("[How a Hose Bibb Vacuum Breaker Works]("),
		vacuumBreakerTerm.body,
	)

	const pressureVsFlowPost = await markdownForPathname(
		"/low-water-pressure-vs-low-flow-gauge-and-bucket",
	)
	assert.ok(pressureVsFlowPost)
	assert.ok(
		pressureVsFlowPost.body.includes(
			"https://www.youtube.com/watch?v=4yWOBAXPCeM",
		),
	)
	assert.ok(pressureVsFlowPost.body.includes("[hose bib]("))
	assert.ok(pressureVsFlowPost.body.includes("[pressure-reducing valve]("))

	const faucetAeratorTerm = await markdownForPathname(
		"/glossary/plumbing/faucet-aerator",
	)
	assert.ok(faucetAeratorTerm)
	assert.ok(
		faucetAeratorTerm.body.includes(
			"[Low Water Pressure vs. Low Flow: Gauge and Bucket](",
		),
		faucetAeratorTerm.body,
	)
})

test("llms.txt file lists point at markdown copies", async () => {
	const { llmsTxtResponse } = await import("../../lib/llms-txt-body")
	const { LLMS_FULL_PATH, llmsFullSectionFiles, markdownPageUrl } =
		await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const response: Response = await llmsTxtResponse()
	const body = await response.text()
	assert.ok(body.includes(`Base URL: ${siteConfig.url}/`))
	assert.ok(body.includes(markdownPageUrl("/service-offerings/drain-cleaning")))
	assert.ok(body.includes(markdownPageUrl("/facts")))
	assert.ok(body.includes(markdownPageUrl("/")))
	assert.ok(body.includes("[Home]("))
	assert.ok(body.includes(markdownPageUrl("/expert-tips")))
	const { freshPagePathnames } = await import("./fresh-pages")
	for (const pathname of freshPagePathnames) {
		assert.ok(
			body.includes(markdownPageUrl(pathname)),
			`${pathname} must appear in llms.txt`,
		)
	}
	assert.ok(body.includes(`${siteConfig.url}${LLMS_FULL_PATH}`))
	for (const file of llmsFullSectionFiles) {
		assert.ok(
			body.includes(`${siteConfig.url}${file.path}`),
			`llms.txt must link ${file.path}`,
		)
	}
	assert.equal(
		body.includes(`${siteConfig.url}/service-offerings/drain-cleaning)`),
		false,
		"service listings should use .md URLs, not HTML",
	)
	assert.ok(body.includes(markdownPageUrl("/faq")))
	assert.ok(body.includes(markdownPageUrl("/service-category/plumbing")))
	assert.ok(body.includes(markdownPageUrl("/service-category/septic")))
	assert.ok(body.includes(markdownPageUrl("/service-category/commercial")))
	assert.ok(body.includes(markdownPageUrl("/testimonials")))
	assert.ok(body.includes(markdownPageUrl("/insurance-claims")))
	assert.ok(body.includes("## Plumbing glossary"))
	assert.ok(body.includes("## Septic glossary"))
	const { getAllGlossaryEntries, glossaryTermPath } =
		await import("../../lib/glossary")
	const glossaryEntries = await getAllGlossaryEntries()
	assert.equal(glossaryEntries.length, 96, "expected 96 glossary terms")
	for (const { topic, term } of glossaryEntries) {
		assert.ok(
			body.includes(markdownPageUrl(glossaryTermPath(topic, term.slug))),
			`llms.txt glossary term ${term.slug}`,
		)
	}
	const { guideCategorySlugs } = await import("../../lib/guide-categories")
	for (const slug of guideCategorySlugs) {
		assert.ok(
			body.includes(markdownPageUrl(`/category/${slug}`)),
			`/category/${slug}.md`,
		)
	}
	assert.ok(
		body.includes(markdownPageUrl("/rebates")),
		"rebates should be listed in llms.txt",
	)
	assert.ok(
		body.includes(markdownPageUrl("/careers")),
		"careers should be listed in llms.txt",
	)
	assert.ok(
		body.includes(markdownPageUrl("/careers/licensed-plumber")),
		"licensed plumber job should be listed in llms.txt",
	)
	assert.ok(
		body.includes(markdownPageUrl("/privacy-policy")),
		"privacy policy should be listed in llms.txt",
	)
	assert.ok(
		body.includes(markdownPageUrl("/terms-of-service")),
		"terms of service should be listed in llms.txt",
	)
	const { RANKED_ARCHIVE_PATHNAMES } = await import("../../lib/seo")
	for (const pathname of RANKED_ARCHIVE_PATHNAMES) {
		assert.equal(
			body.includes(markdownPageUrl(pathname)),
			false,
			`${pathname} is a thin ranking view and stays out of llms.txt`,
		)
	}
})

test("glossary term narrative keeps local copy and drops related lists", async () => {
	const { glossaryTermNarrativeMarkdown } = await import("../../lib/llms")
	const narrative = glossaryTermNarrativeMarkdown(`# ATU: Septic Glossary

Source: https://www.wadesplumbingandseptic.com/glossary/septic/atu

A secondary treatment unit.

Also known as: ATU

## Definition

Treats wastewater beyond primary settling.

## Santa Cruz County

Coastal lots often need extra treatment.

## Homeowner tip

Keep the service contract current.

## Related services

- [Engineered Septic System Installation](https://www.wadesplumbingandseptic.com/service-offerings/engineered-septic-system-installation.md)

## Related terms

- [Effluent](https://www.wadesplumbingandseptic.com/glossary/septic/effluent.md)
`)
	assert.ok(narrative.includes("# ATU: Septic Glossary"))
	assert.ok(narrative.includes("## Santa Cruz County"))
	assert.ok(narrative.includes("Coastal lots often need extra treatment."))
	assert.ok(narrative.includes("Keep the service contract current."))
	assert.ok(narrative.includes("Also known as: ATU"))
	assert.equal(narrative.includes("Related services"), false)
	assert.equal(narrative.includes("Related terms"), false)
	assert.equal(narrative.includes("Engineered Septic"), false)
})

test("llms-full copies the glossary hub and every guide markdown twin", async () => {
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const { getAllGlossaryEntries, glossaryTermPath } =
		await import("../../lib/glossary")
	const { getAllRoutes } = await import("../../lib/content")
	const { llmsFullByteIssues, markdownPageUrl, selectIndexableGuides } =
		await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const corpus = await buildLlmsFullCorpus()
	const glossarySection = corpus.sections.glossary
	assert.ok(glossarySection.includes("# Glossary"))
	assert.ok(glossarySection.includes(`Source: ${siteConfig.url}/glossary`))
	const glossaryEntries = await getAllGlossaryEntries()
	assert.equal(glossaryEntries.length, 96, "expected 96 glossary terms")
	for (const { topic, term } of glossaryEntries) {
		assert.ok(
			glossarySection.includes(`[${term.term}](`),
			`glossary term ${term.slug}`,
		)
		assert.ok(
			glossarySection.includes(
				markdownPageUrl(glossaryTermPath(topic, term.slug)),
			),
			`glossary term link ${term.slug}`,
		)
		assert.ok(
			glossarySection.includes(
				`Source: ${siteConfig.url}${glossaryTermPath(topic, term.slug)}`,
			),
			`glossary term body ${term.slug}`,
		)
		assert.ok(
			glossarySection.includes(term.localContext),
			`glossary term Santa Cruz County copy ${term.slug}`,
		)
		assert.ok(
			glossarySection.includes(term.homeownerTip),
			`glossary term homeowner tip ${term.slug}`,
		)
	}
	assert.equal(
		[...glossarySection.matchAll(/^### Santa Cruz County$/gm)].length,
		96,
		"each glossary term should keep its Santa Cruz County heading",
	)
	assert.equal(
		[...glossarySection.matchAll(/^### Definition$/gm)].length,
		96,
		"each glossary term should keep its Definition heading",
	)
	assert.equal(
		[...glossarySection.matchAll(/^### Homeowner tip$/gm)].length,
		96,
		"each glossary term should keep its Homeowner tip heading",
	)
	assert.equal(
		glossarySection.includes("### Related services"),
		false,
		"glossary term related-service lists should be dropped",
	)
	assert.equal(
		glossarySection.includes("### Related terms"),
		false,
		"glossary term related-term lists should be dropped",
	)
	const { posts } = await getAllRoutes()
	const guides = selectIndexableGuides(posts)
	assert.ok(guides.length > 0, "expected indexable guides")
	for (const guide of guides) {
		assert.ok(
			corpus.sections.blog.includes(`Source: ${siteConfig.url}/${guide.slug}`),
			`guide body ${guide.slug}`,
		)
	}
	assert.deepEqual(
		corpus.files.flatMap((file) => llmsFullByteIssues(file.path, file.body)),
		[],
	)
})

test("llms-full copies about, policy, and category archive markdown twins", async () => {
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const { llmsFullAboutPathnames, llmsFullCategoryArchivePathnames } =
		await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const body = (await buildLlmsFullCorpus()).sections.about
	assert.ok(body.includes("# About and policies"))
	assert.ok(llmsFullAboutPathnames.length > 0, "expected about pages")
	for (const pathname of llmsFullAboutPathnames) {
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`about body ${pathname}`,
		)
	}
	assert.ok(llmsFullCategoryArchivePathnames.length > 0, "expected archives")
	for (const pathname of llmsFullCategoryArchivePathnames) {
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`category archive ${pathname}`,
		)
	}
	assert.ok(body.includes("family-owned plumbing and septic company"))
	assert.ok(body.includes("We do not publish star ratings or review counts"))
	assert.ok(body.includes("from Wade's licensed plumbing and septic team"))
})

test("town hub narrative keeps unique local copy and drops boilerplate", async () => {
	const { townHubNarrativeMarkdown } = await import("../../lib/llms")
	const narrative =
		townHubNarrativeMarkdown(`Wade's does plumbing in Example Town.

## Plumbing Wade's does in Example Town

Pipe repair on mixed-era laterals.

## County permits, SLVWD water, septic with documented sewer exceptions

Bear Creek Estates / CSA 07 sewer exceptions.

## Septic on steep lots

Engineered install with your engineer.

## Freeze, access, and nearby towns

Upstream canyons freeze harder than Felton.

## Frequently Asked Questions

### Does Wade's serve Example Town?

Yes.

## Sources

- Example source

## Serving Example Town

Call for a free quote.
`)
	assert.ok(narrative.includes("Wade's does plumbing in Example Town."))
	assert.ok(narrative.includes("## Plumbing Wade's does in Example Town"))
	assert.ok(narrative.includes("Bear Creek Estates / CSA 07 sewer exceptions."))
	assert.ok(narrative.includes("## Freeze, access, and nearby towns"))
	assert.equal(narrative.includes("Frequently Asked Questions"), false)
	assert.equal(narrative.includes("## Sources"), false)
	assert.equal(narrative.includes("Serving Example Town"), false)
	assert.equal(narrative.includes("Does Wade's serve Example Town?"), false)
})

test("llms-full copies unique town hub narrative for every town", async () => {
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const { serviceAreaLocations } = await import("../../lib/service-areas")
	const { siteConfig } = await import("../../lib/site")
	const corpus = await buildLlmsFullCorpus()
	const townSection = corpus.sections.towns
	assert.ok(townSection.includes("# Town guides"))
	assert.ok(serviceAreaLocations.length === 30, "expected 30 town hubs")
	for (const location of serviceAreaLocations) {
		assert.ok(
			townSection.includes(`Source: ${siteConfig.url}${location.href}`),
			`town body ${location.href}`,
		)
	}
	assert.equal(
		[...townSection.matchAll(/^### Plumbing Wade's does /gm)].length,
		30,
		"each town should keep its unique plumbing heading",
	)
	assert.ok(
		townSection.includes("Bear Creek Estates"),
		"Boulder Creek sewer exceptions",
	)
	assert.ok(townSection.includes("CSA 07"), "Boulder Creek CSA 07")
	assert.ok(townSection.includes("Westside"), "Santa Cruz Westside")
	assert.ok(townSection.includes("Seabright"), "Santa Cruz Seabright")
	assert.equal(townSection.includes("Questions people ask"), false)
	assert.equal(townSection.includes("Frequently Asked Questions"), false)
	assert.equal(townSection.includes("Nearby communities we serve"), false)
	assert.equal(
		townSection.includes("## Sources") || townSection.includes("### Sources"),
		false,
		"town Sources blocks should be dropped",
	)
	assert.ok(corpus.sections.guides.includes("# Compare and maintenance"))
	const { llmsFullHomeownerGuidePathnames } = await import("../../lib/llms")
	for (const pathname of llmsFullHomeownerGuidePathnames) {
		assert.ok(
			corpus.sections.guides.includes(`Source: ${siteConfig.url}${pathname}`),
			`homeowner guide ${pathname}`,
		)
	}
})

test("city-service narrative keeps unique local copy and drops boilerplate", async () => {
	const { cityServiceNarrativeMarkdown } = await import("../../lib/llms")
	const narrative =
		cityServiceNarrativeMarkdown(`Wade's Plumbing & Septic provides hydro jetting in Aptos. Quotes are free.

Unique Aptos laterals collect grease and roots.

## Common issues

- Roots at mid-yard bellies

## FAQs

### Does Wade's Plumbing & Septic provide hydro jetting in Aptos?

Yes.

### How do I get a free quote?

Call.

### What hydro jetting issues come up in Aptos?

Grease.

### When is hydro jetting the right call in Aptos instead of snaking?

When the camera shows an intact pipe.

## Sources

- County example source

## Nearby towns

- Capitola
`)
	assert.ok(
		narrative.includes("Unique Aptos laterals collect grease and roots."),
	)
	assert.equal(
		narrative.includes("Wade's Plumbing & Septic provides hydro jetting"),
		false,
	)
	assert.equal(narrative.includes("## Common issues"), false)
	assert.ok(narrative.includes("## Sources"))
	assert.ok(
		narrative.includes(
			"When is hydro jetting the right call in Aptos instead of snaking?",
		),
	)
	assert.equal(narrative.includes("Nearby towns"), false)
	assert.equal(narrative.includes("How do I get a free quote?"), false)
	assert.equal(
		narrative.includes("Does Wade's Plumbing & Septic provide hydro jetting"),
		false,
	)
	assert.equal(
		narrative.includes("What hydro jetting issues come up in Aptos?"),
		false,
	)
})

test("llms-full copies unique city-service narrative for every page", async () => {
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const { cityServicePages, cityServicePath } =
		await import("../../lib/city-service-pages")
	const { siteConfig } = await import("../../lib/site")
	const body = (await buildLlmsFullCorpus()).sections.guides
	assert.ok(body.includes("# Local service guides"))
	assert.ok(cityServicePages.length > 0, "expected city-service pages")
	const start = body.indexOf("# Local service guides")
	assert.ok(start >= 0, "missing # Local service guides")
	const section = body.slice(start)
	for (const page of cityServicePages) {
		const pathname = cityServicePath(page.citySlug, page.serviceSlug)
		assert.ok(
			section.includes(`Source: ${siteConfig.url}${pathname}`),
			pathname,
		)
		assert.ok(
			section.includes(page.localAngle.slice(0, 48)),
			`unique angle missing for ${pathname}`,
		)
		if (page.localHeading) {
			assert.ok(
				section.includes(page.localHeading),
				`local heading missing for ${pathname}`,
			)
		}
		if (page.sources?.length) {
			assert.ok(
				section.includes(page.sources[0]!.title),
				`sources missing for ${pathname}`,
			)
		}
	}
	assert.ok(
		section.includes(
			"Aptos and Rio Del Mar area lines collect grease and roots",
		),
	)
	assert.equal(section.includes("Nearby towns"), false)
	assert.equal(section.includes("How do I get a free quote?"), false)
	assert.equal(section.includes("Common issues"), false)
})

test("repeated boilerplate drop keeps FAQs and Sources", async () => {
	const { repeatedBoilerplateNarrativeMarkdown } =
		await import("../../lib/llms")
	const narrative = repeatedBoilerplateNarrativeMarkdown(`Intro stays.

## Frequently Asked Questions

### When is snaking enough?

When one fixture is slow.

## Sources

- County example source

## Related services

- Drain cleaning

## Serving Santa Cruz County, CA

Call for a free quote.

## Ready for a free quote?

Call.

## Request a free quote

Call.
`)
	assert.ok(narrative.includes("Intro stays."))
	assert.ok(narrative.includes("## Frequently Asked Questions"))
	assert.ok(narrative.includes("When is snaking enough?"))
	assert.ok(narrative.includes("## Sources"))
	assert.ok(narrative.includes("County example source"))
	assert.equal(narrative.includes("Related services"), false)
	assert.equal(narrative.includes("Serving Santa Cruz County"), false)
	assert.equal(narrative.includes("Ready for a free quote"), false)
	assert.equal(narrative.includes("Request a free quote"), false)
})

test("service narrative keeps FAQs and drops Sources", async () => {
	const { serviceNarrativeMarkdown } = await import("../../lib/llms")
	const narrative = serviceNarrativeMarkdown(`Hydro jetting scours the pipe.

## Frequently Asked Questions

### When is hydro jetting the right fix?

When the pipe is intact.

## Sources

- County example source

## Serving Santa Cruz County, CA

Call.
`)
	assert.ok(narrative.includes("Hydro jetting scours the pipe."))
	assert.ok(narrative.includes("When is hydro jetting the right fix?"))
	assert.equal(narrative.includes("## Sources"), false)
	assert.equal(narrative.includes("County example source"), false)
	assert.equal(narrative.includes("Serving Santa Cruz County"), false)
})

test("blog guide llms-full copy drops images, Sources, and quote CTAs", async () => {
	const { llmsFullBlogGuideSection } = await import("../../lib/llms")
	const copy = llmsFullBlogGuideSection(`Nitrate rules apply in sandy soils.

![Enhanced treatment septic control panel](/images/work/advanced-septic-control-panel.webp)

## Frequently asked questions

### Does every lot need nitrogen reduction?

No.

## Sources

- County ordinance

## Request a free quote

Call for a free quote.
`)
	assert.ok(copy.includes("Nitrate rules apply in sandy soils."))
	assert.ok(copy.includes("Does every lot need nitrogen reduction?"))
	assert.equal(copy.includes("advanced-septic-control-panel"), false)
	assert.equal(copy.includes("### Sources"), false)
	assert.equal(copy.includes("Request a free quote"), false)
})

test("blog guide llms-full copy drops the transcript", async () => {
	const { llmsFullBlogGuideSection } = await import("../../lib/llms")
	const copy =
		llmsFullBlogGuideSection(`A sink can drain and still lose its seal.

## Why the vent matters

The vent gives air a route.

## Read the transcript

You know what I think is crazy about plumbing? The full spoken walkthrough continues for many paragraphs here.

## Request a free quote

Call for a free quote.
`)
	assert.ok(copy.includes("A sink can drain and still lose its seal."))
	assert.ok(copy.includes("The vent gives air a route."))
	assert.equal(copy.includes("Read the transcript"), false)
	assert.equal(copy.includes("crazy about plumbing"), false)
})

test("remaining blog guides can drop FAQs in llms-full copies", async () => {
	const { llmsFullBlogGuideSection } = await import("../../lib/llms")
	const copy = llmsFullBlogGuideSection(
		`A winter checklist for Santa Cruz County homes.

## Frequently asked questions

### Do coastal houses freeze?

Usually not.

## Sources

- NOAA
`,
		{ dropFaqs: true },
	)
	assert.ok(copy.includes("A winter checklist for Santa Cruz County homes."))
	assert.equal(copy.includes("Frequently asked questions"), false)
	assert.equal(copy.includes("Do coastal houses freeze"), false)
})

test("llms-full keeps Best guides FAQs and Sources without Related services", async () => {
	const { buildLlmsFullCorpus } = await import("../../lib/llms-full-body")
	const {
		llmsFullByteIssues,
		llmsFullHomeownerGuidePathnames,
		llmsFullSectionFiles,
	} = await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const corpus = await buildLlmsFullCorpus()
	const guidesBody = corpus.sections.guides
	const compareStart = guidesBody.indexOf("# Compare and maintenance")
	const compareEnd = guidesBody.indexOf("# Local service guides")
	assert.ok(compareStart >= 0, "missing # Compare and maintenance")
	assert.ok(compareEnd > compareStart, "missing # Local service guides")
	const compareSection = guidesBody.slice(compareStart, compareEnd)
	for (const pathname of llmsFullHomeownerGuidePathnames) {
		assert.ok(
			compareSection.includes(`Source: ${siteConfig.url}${pathname}`),
			pathname,
		)
	}
	assert.ok(compareSection.includes("Frequently Asked Questions"))
	assert.ok(compareSection.includes("### Sources"))
	assert.equal(compareSection.includes("Related services"), false)
	assert.equal(compareSection.includes("Ready for a free quote"), false)
	const aboutSection = corpus.sections.about
	assert.ok(aboutSection.includes(`Source: ${siteConfig.url}/septic-solutions`))
	assert.ok(aboutSection.includes("What septic work does Wade's do"))
	assert.equal(
		aboutSection.includes("## Related services") ||
			aboutSection.includes("### Related services"),
		false,
		"septic-solutions Related services should be dropped",
	)
	const servicesSection = corpus.sections.services
	assert.equal(
		servicesSection.includes("Serving Santa Cruz County, CA"),
		false,
		"service Serving blocks should be dropped",
	)
	assert.equal(
		servicesSection.includes("### Sources"),
		false,
		"repeated service Sources lists should be dropped",
	)
	const blogBody = corpus.sections.blog
	const recentStart = blogBody.indexOf("# Recent guides")
	const remainingStart = blogBody.indexOf("\n# Guides\n")
	assert.ok(recentStart >= 0 && remainingStart > recentStart)
	const recentSection = blogBody.slice(recentStart, remainingStart)
	const remainingSection = blogBody.slice(remainingStart)
	assert.equal(
		recentSection.includes("### Sources"),
		false,
		"repeated Expert Tips Sources lists should be dropped",
	)
	assert.equal(
		remainingSection.includes("### Sources"),
		false,
		"repeated Expert Tips Sources lists should be dropped",
	)
	assert.equal(
		recentSection.includes("### Request a free quote"),
		false,
		"repeated Expert Tips quote CTAs should be dropped",
	)
	assert.equal(
		remainingSection.includes("### Request a free quote"),
		false,
		"repeated Expert Tips quote CTAs should be dropped",
	)
	assert.equal(
		recentSection.includes("![") || remainingSection.includes("!["),
		false,
		"repeated Expert Tips images should be dropped",
	)
	assert.equal(
		recentSection.includes("You know what I think is crazy about plumbing") ||
			remainingSection.includes(
				"You know what I think is crazy about plumbing",
			),
		false,
		"P-trap video transcript should be dropped from llms-full",
	)
	assert.ok(corpus.hub.includes("# Full-text files"))
	for (const file of llmsFullSectionFiles) {
		assert.ok(
			corpus.hub.includes(`${siteConfig.url}${file.path}`),
			`hub must link ${file.path}`,
		)
	}
	assert.deepEqual(
		corpus.files.flatMap((file) => llmsFullByteIssues(file.path, file.body)),
		[],
	)
})
