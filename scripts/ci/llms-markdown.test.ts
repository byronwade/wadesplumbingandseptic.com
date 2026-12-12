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

test("llms-full.txt stays under the 1.6 MB assistant fetch cap", async () => {
	const { LLMS_FULL_MAX_BYTES } = await import("../../lib/llms")
	assert.equal(LLMS_FULL_MAX_BYTES, 1_600_000)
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
})

test("llms.txt file lists point at markdown copies", async () => {
	const { GET } = await import("../../app/llms.txt/route")
	const { markdownPageUrl } = await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const response: Response = await GET()
	const body = await response.text()
	assert.ok(body.includes(`Base URL: ${siteConfig.url}/`))
	assert.ok(body.includes(markdownPageUrl("/service-offerings/drain-cleaning")))
	assert.ok(body.includes(markdownPageUrl("/facts")))
	assert.ok(body.includes(markdownPageUrl("/")))
	assert.ok(body.includes("[Home]("))
	assert.ok(body.includes(markdownPageUrl("/expert-tips")))
	assert.ok(
		body.includes(
			markdownPageUrl("/how-a-p-trap-can-fail-even-when-your-sink-drains"),
		),
		"P-trap walkthrough must appear in llms.txt",
	)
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
	assert.equal(glossaryEntries.length, 95, "expected 95 glossary terms")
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
	assert.equal(
		body.includes(markdownPageUrl("/rebates")),
		false,
		"rebates stay out of llms.txt until current programs are confirmed",
	)
	assert.equal(body.includes(markdownPageUrl("/careers")), false)
	assert.equal(body.includes(markdownPageUrl("/privacy-policy")), false)
	assert.equal(body.includes(markdownPageUrl("/terms-of-service")), false)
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

test("llms-full.txt copies the glossary hub and every guide markdown twin", async () => {
	const { GET } = await import("../../app/llms-full.txt/route")
	const { getAllGlossaryEntries, glossaryTermPath } =
		await import("../../lib/glossary")
	const { getAllRoutes } = await import("../../lib/content")
	const { LLMS_FULL_MAX_BYTES, markdownPageUrl, selectIndexableGuides } =
		await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const response: Response = await GET()
	const body = await response.text()
	assert.ok(body.includes("# Glossary"))
	assert.ok(body.includes(`Source: ${siteConfig.url}/glossary`))
	const glossaryEntries = await getAllGlossaryEntries()
	assert.equal(glossaryEntries.length, 95, "expected 95 glossary terms")
	const glossaryStart = body.indexOf("# Glossary")
	const glossaryEnd = body.indexOf("# Recent guides")
	assert.ok(glossaryStart >= 0, "missing # Glossary")
	assert.ok(
		glossaryEnd > glossaryStart,
		"missing # Recent guides after glossary",
	)
	const glossarySection = body.slice(glossaryStart, glossaryEnd)
	for (const { topic, term } of glossaryEntries) {
		assert.ok(body.includes(`[${term.term}](`), `glossary term ${term.slug}`)
		assert.ok(
			body.includes(markdownPageUrl(glossaryTermPath(topic, term.slug))),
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
		95,
		"each glossary term should keep its Santa Cruz County heading",
	)
	assert.equal(
		[...glossarySection.matchAll(/^### Definition$/gm)].length,
		95,
		"each glossary term should keep its Definition heading",
	)
	assert.equal(
		[...glossarySection.matchAll(/^### Homeowner tip$/gm)].length,
		95,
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
			body.includes(`Source: ${siteConfig.url}/${guide.slug}`),
			`guide body ${guide.slug}`,
		)
	}
	assert.ok(
		Buffer.byteLength(body, "utf8") < LLMS_FULL_MAX_BYTES,
		`llms-full.txt is ${Buffer.byteLength(body, "utf8")} bytes; stay under 1.6 MB`,
	)
})

test("llms-full.txt copies about, policy, and category archive markdown twins", async () => {
	const { GET } = await import("../../app/llms-full.txt/route")
	const {
		LLMS_FULL_MAX_BYTES,
		llmsFullAboutPathnames,
		llmsFullCategoryArchivePathnames,
	} = await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const response: Response = await GET()
	const body = await response.text()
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
	assert.ok(
		Buffer.byteLength(body, "utf8") < LLMS_FULL_MAX_BYTES,
		`llms-full.txt is ${Buffer.byteLength(body, "utf8")} bytes; stay under 1.6 MB`,
	)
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

test("llms-full.txt copies unique town hub narrative for every town", async () => {
	const { GET } = await import("../../app/llms-full.txt/route")
	const { serviceAreaLocations } = await import("../../lib/service-areas")
	const { siteConfig } = await import("../../lib/site")
	const response: Response = await GET()
	const body = await response.text()
	assert.ok(body.includes("# Town guides"))
	assert.ok(serviceAreaLocations.length === 30, "expected 30 town hubs")
	const townStart = body.indexOf("# Town guides")
	const townEnd = body.indexOf("# Compare and maintenance")
	assert.ok(townStart >= 0, "missing # Town guides")
	assert.ok(
		townEnd > townStart,
		"missing # Compare and maintenance after towns",
	)
	const townSection = body.slice(townStart, townEnd)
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
	assert.ok(body.includes("# Compare and maintenance"))
	const { LLMS_FULL_MAX_BYTES, llmsFullHomeownerGuidePathnames } =
		await import("../../lib/llms")
	for (const pathname of llmsFullHomeownerGuidePathnames) {
		assert.ok(
			body.includes(`Source: ${siteConfig.url}${pathname}`),
			`homeowner guide ${pathname}`,
		)
	}
	assert.ok(
		Buffer.byteLength(body, "utf8") < LLMS_FULL_MAX_BYTES,
		`llms-full.txt is ${Buffer.byteLength(body, "utf8")} bytes; stay under 1.6 MB`,
	)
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

test("llms-full.txt copies unique city-service narrative for every page", async () => {
	const { GET } = await import("../../app/llms-full.txt/route")
	const { cityServicePages, cityServicePath } =
		await import("../../lib/city-service-pages")
	const { LLMS_FULL_MAX_BYTES } = await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const response: Response = await GET()
	const body = await response.text()
	assert.ok(body.includes("# Local service guides"))
	assert.ok(cityServicePages.length > 0, "expected city-service pages")
	const start = body.indexOf("# Local service guides")
	const end = body.indexOf("# Key pages")
	assert.ok(start >= 0, "missing # Local service guides")
	assert.ok(end > start, "missing # Key pages after local service guides")
	const section = body.slice(start, end)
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
	assert.ok(
		Buffer.byteLength(body, "utf8") < LLMS_FULL_MAX_BYTES,
		`llms-full.txt is ${Buffer.byteLength(body, "utf8")} bytes; stay under 1.6 MB`,
	)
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

test("llms-full.txt keeps Best guides FAQs and Sources without Related services", async () => {
	const { GET } = await import("../../app/llms-full.txt/route")
	const { LLMS_FULL_MAX_BYTES, llmsFullHomeownerGuidePathnames } =
		await import("../../lib/llms")
	const { siteConfig } = await import("../../lib/site")
	const response: Response = await GET()
	const body = await response.text()
	const compareStart = body.indexOf("# Compare and maintenance")
	const compareEnd = body.indexOf("# Local service guides")
	assert.ok(compareStart >= 0, "missing # Compare and maintenance")
	assert.ok(compareEnd > compareStart, "missing # Local service guides")
	const compareSection = body.slice(compareStart, compareEnd)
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
	const aboutStart = body.indexOf("# About and policies")
	const aboutEnd = body.indexOf("# Glossary")
	assert.ok(aboutStart >= 0 && aboutEnd > aboutStart)
	const aboutSection = body.slice(aboutStart, aboutEnd)
	assert.ok(aboutSection.includes(`Source: ${siteConfig.url}/septic-solutions`))
	assert.ok(aboutSection.includes("What septic work does Wade's do"))
	assert.equal(
		aboutSection.includes("## Related services") ||
			aboutSection.includes("### Related services"),
		false,
		"septic-solutions Related services should be dropped",
	)
	const servicesStart = body.indexOf("\n# Services\n")
	assert.ok(servicesStart >= 0, "missing # Services")
	const servicesSection = body.slice(servicesStart)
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
	const recentStart = body.indexOf("# Recent guides")
	const remainingStart = body.indexOf("\n# Guides\n")
	assert.ok(recentStart >= 0 && remainingStart > recentStart)
	const recentSection = body.slice(recentStart, remainingStart)
	const remainingSection = body.slice(remainingStart, compareStart)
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
	assert.ok(
		Buffer.byteLength(body, "utf8") < LLMS_FULL_MAX_BYTES,
		`llms-full.txt is ${Buffer.byteLength(body, "utf8")} bytes; stay under 1.6 MB`,
	)
})
