import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import matter from "gray-matter"

import { faqs } from "../../lib/home-content"
import {
	knowsAboutNames,
	plumbingTopicEntities,
	serviceOfferingSameAs,
	serviceOfferingTopic,
	serviceOfferingTopicNameBySlug,
	townEntities,
	townPlaceSameAs,
	wikidataUrl,
	wikipediaUrl,
} from "../../lib/entity-links"
import {
	aboutPageJsonLd,
	contactPageJsonLd,
	areaServedDriftIssues,
	articleJsonLd,
	breadcrumbJsonLd,
	businessId,
	cslbOrganizationId,
	websiteId,
	collectionPageJsonLd,
	companyFactsJsonLd,
	contentPageBreadcrumbs,
	faqPageJsonLd,
	founderPersonId,
	founderPersonJsonLd,
	listedServiceEntry,
	listedServicesJsonLd,
	localBusinessJsonLd,
	offerCatalogDriftIssues,
	offerCatalogId,
	offerCatalogJsonLd,
	rankedArchiveBreadcrumbs,
	santaCruzCountyId,
	serviceAreaPlaceJsonLd,
	serviceJsonLd,
	servicePageBreadcrumbs,
	sitewideJsonLd,
	SPEAKABLE_CSS_SELECTORS,
	speakableSpecificationJsonLd,
	videoObjectJsonLd,
} from "../../lib/seo"
import {
	leaksAndLogicChannel,
	leaksAndLogicEpisodes,
} from "../../lib/leaks-and-logic"
import { parsePostVideo } from "../../lib/video"
import { listedServicePages } from "../../lib/service-listings"
import { serviceAreaLocations } from "../../lib/service-areas"
import { siteConfig } from "../../lib/site"
import type { ContentDocument } from "../../lib/content"
import { normalizeConversion } from "../../lib/content-conversion"
import {
	HOMEPAGE_JSON_LD_BUDGET_BYTES,
	breadcrumbJsonLdMatchIssues,
	collectJsonLdNodes,
	canonicalBusinessId,
	canonicalFounderPersonId,
	EXPECTED_OPENING_HOURS,
	jsonLdArticleIdentityIssues,
	jsonLdBrokenSamePageIdIssues,
	jsonLdIdConflictIssues,
	jsonLdOpeningHoursIssues,
	jsonLdParseIssues,
	jsonLdPayloadBytes,
	jsonLdQuoteFormIssues,
	jsonLdRequiredFieldIssues,
	jsonLdTypeIssues,
	parseJsonLdScripts,
	resolveOfferCatalog,
} from "./json-ld-validate"

const document: ContentDocument = {
	slug: "drain-cleaning",
	title: "Drain Cleaning",
	description: "Drain cleaning in Santa Cruz County.",
	date: "2026-04-13",
	category: "Plumbing",
	content: "",
	conversion: normalizeConversion(null, {
		slug: "drain-cleaning",
		title: "Drain Cleaning",
		description: "Drain cleaning in Santa Cruz County.",
	}),
}

test("LocalBusiness areaServed and hasOfferCatalog match the live hub and service lists", () => {
	const business = localBusinessJsonLd()
	assert.deepEqual(areaServedDriftIssues(business.areaServed), [])
	assert.deepEqual(
		offerCatalogDriftIssues(business.hasOfferCatalog, listedServicePages()),
		[],
	)
	assert.ok(
		offerCatalogDriftIssues(undefined, listedServicePages()).includes(
			"hasOfferCatalog missing",
		),
	)
	const catalog = business.hasOfferCatalog
	assert.ok(catalog && "itemListElement" in catalog)
	assert.equal(catalog["@id"], offerCatalogId)
	const firstOffer = catalog.itemListElement[0]?.itemOffered
	assert.ok(firstOffer)
	assert.equal("description" in firstOffer, false)
	assert.equal("provider" in firstOffer, false)
})

test("shared layout LocalBusiness points at the OfferCatalog and town @ids", () => {
	const layout = localBusinessJsonLd(undefined, {
		offerCatalog: "ref",
		areaServed: "ref",
	})
	assert.deepEqual(layout.hasOfferCatalog, { "@id": offerCatalogId })
	assert.deepEqual(layout.areaServed[0], { "@id": santaCruzCountyId })
	assert.equal("name" in layout.areaServed[1]!, false)
	assert.deepEqual(areaServedDriftIssues(layout.areaServed), [])
	const catalog = offerCatalogJsonLd(listedServicePages())
	assert.equal(catalog["@id"], offerCatalogId)
	assert.deepEqual(
		offerCatalogDriftIssues(
			resolveOfferCatalog(layout, collectJsonLdNodes(catalog)),
			listedServicePages(),
		),
		[],
	)
})

test("site JSON-LD generators include the required fields", () => {
	const nodes = [
		localBusinessJsonLd(),
		articleJsonLd(document),
		serviceJsonLd(document),
		faqPageJsonLd([
			{
				question: "Are quotes free?",
				answer: "Yes, quotes are free.",
			},
		]),
		breadcrumbJsonLd([
			{ name: "Home", path: "/" },
			{ name: "Drain Cleaning", path: "/service-offerings/drain-cleaning" },
		]),
		breadcrumbJsonLd([{ name: "Home", path: "/" }]),
		listedServicesJsonLd([
			{
				slug: "drain-cleaning",
				title: "Drain Cleaning",
				description: "Drain cleaning in Santa Cruz County.",
			},
		]),
		companyFactsJsonLd(),
		aboutPageJsonLd({
			...document,
			slug: "about-us",
			title: "About Us",
		}),
		contactPageJsonLd({
			...document,
			slug: "contact",
			title: "Contact Us",
		}),
		founderPersonJsonLd(),
		collectionPageJsonLd({
			name: "Compare Guides",
			description: "Side-by-side plumbing and septic choice guides.",
			pathname: "/compare",
			items: [
				{
					name: "Conventional vs Engineered Septic",
					path: "/compare/conventional-vs-engineered-septic",
				},
			],
		}),
	]
	for (const node of nodes) {
		assert.deepEqual(
			jsonLdRequiredFieldIssues(node),
			[],
			JSON.stringify(node["@type"]),
		)
		assert.deepEqual(jsonLdTypeIssues(node), [], JSON.stringify(node["@type"]))
	}
})

test("SpeakableSpecification uses live hero and summary cssSelectors", () => {
	const speakable = speakableSpecificationJsonLd()
	assert.equal(speakable["@type"], "SpeakableSpecification")
	assert.deepEqual(speakable.cssSelector, [...SPEAKABLE_CSS_SELECTORS])
	assert.ok(speakable.cssSelector.includes("h1.speakable-headline"))
	assert.ok(speakable.cssSelector.includes(".speakable-summary"))
	assert.deepEqual(jsonLdTypeIssues({ speakable }), [])
	assert.deepEqual(jsonLdRequiredFieldIssues({ speakable }), [])
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "SpeakableSpecification",
		}).some((issue) => issue.includes("cssSelector")),
	)
	assert.equal(
		articleJsonLd(document).speakable["@type"],
		"SpeakableSpecification",
	)
	assert.equal(
		aboutPageJsonLd({ ...document, slug: "about-us", title: "About Us" })
			.speakable["@type"],
		"SpeakableSpecification",
	)
})

test("Leaks & Logic CollectionPage ItemList points at each article and video", () => {
	const items = leaksAndLogicEpisodes.map((episode) => {
		const path = `/${episode.slug}`
		const articleUrl = `${siteConfig.url}${path}`
		return {
			name: episode.articleTitle,
			path,
			item: {
				"@id": `${articleUrl}#article`,
				url: articleUrl,
				name: episode.articleTitle,
				video: { "@id": `${articleUrl}#video` },
			},
		}
	})
	const node = collectionPageJsonLd({
		name: "Leaks & Logic",
		description: "Video walkthroughs.",
		pathname: "/leaks-and-logic",
		items,
	})
	assert.equal(node.speakable["@type"], "SpeakableSpecification")
	assert.deepEqual(node.publisher, { "@id": businessId })
	assert.equal(node.mainEntity.numberOfItems, leaksAndLogicEpisodes.length)
	assert.equal(
		node.mainEntity.itemListElement.length,
		leaksAndLogicEpisodes.length,
	)
	for (const [index, episode] of leaksAndLogicEpisodes.entries()) {
		const listed = node.mainEntity.itemListElement[index]
		const articleUrl = `${siteConfig.url}/${episode.slug}`
		assert.ok(listed)
		assert.ok(listed.item)
		assert.ok(listed.item.video)
		assert.equal(listed.name, episode.articleTitle)
		assert.equal(listed.url, articleUrl)
		assert.equal(listed.item["@id"], `${articleUrl}#article`)
		assert.equal(listed.item.video["@id"], `${articleUrl}#video`)
	}
	assert.deepEqual(jsonLdTypeIssues(node), [])
	assert.deepEqual(jsonLdRequiredFieldIssues(node), [])
})

test("required-field checks fail closed on empty FAQ, breadcrumb, and plumber nodes", () => {
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "CollectionPage",
			name: "Hub",
			url: "https://www.wadesplumbingandseptic.com/compare",
			mainEntity: { "@type": "Thing" },
		}).some((issue) => issue.includes("ItemList")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "FAQPage",
			mainEntity: [],
		}).some((issue) => issue.includes("mainEntity")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "BreadcrumbList",
			itemListElement: [{ "@type": "ListItem", position: 1 }],
		}).some((issue) => issue.includes("missing name")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "Plumber",
			name: "Wade's Plumbing & Septic",
		}).some((issue) => issue.includes("telephone")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "ContactPoint",
			contactType: "customer service",
		}).some((issue) => issue.includes("telephone")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "Plumber",
			name: "Wade's Plumbing & Septic",
			telephone: siteConfig.phoneE164,
			url: siteConfig.url,
			address: {
				"@type": "PostalAddress",
				streetAddress: siteConfig.address.street,
				addressLocality: siteConfig.address.city,
				addressRegion: siteConfig.address.region,
				postalCode: siteConfig.address.postalCode,
			},
			founder: { "@id": founderPersonId },
			contactPoint: {
				"@type": "ContactPoint",
				telephone: siteConfig.phoneE164,
				contactType: "customer service",
			},
		}).some((issue) => issue.includes("contactPoint.email")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "BlogPosting",
			headline: "A guide",
		}).some((issue) => issue.includes("datePublished")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "BlogPosting",
			headline: "A guide",
			image: "https://www.wadesplumbingandseptic.com/images/example.webp",
			url: "https://www.wadesplumbingandseptic.com/a-guide",
			datePublished: "2026-11-25",
			author: { "@type": "Organization", name: "Wade's Plumbing & Septic" },
		}).some((issue) => issue.includes("dateModified")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "BlogPosting",
			headline: "A guide",
			image: "https://www.wadesplumbingandseptic.com/images/example.webp",
			url: "https://www.wadesplumbingandseptic.com/a-guide",
			datePublished: "2026-11-25",
			dateModified: "2026-11-25",
			author: { "@id": businessId },
		}).some((issue) => issue.includes("publisher")),
	)
})

test("BlogPosting author and publisher must be the Plumber @id", () => {
	assert.deepEqual(
		jsonLdArticleIdentityIssues(collectJsonLdNodes(articleJsonLd(document))),
		[],
	)
	assert.ok(
		jsonLdArticleIdentityIssues([
			{
				"@type": ["BlogPosting", "Article"],
				author: { "@type": "Person", name: "Byron Wade" },
				publisher: { "@id": businessId },
			},
		]).some((issue) => issue.includes("author")),
	)
	assert.equal(canonicalBusinessId, businessId)
})

test("openingHours is weekday 9 to 5 only", () => {
	assert.deepEqual(
		jsonLdOpeningHoursIssues(collectJsonLdNodes(localBusinessJsonLd())),
		[],
	)
	assert.equal(EXPECTED_OPENING_HOURS, "Mo-Fr 09:00-17:00")
	assert.ok(
		jsonLdOpeningHoursIssues([
			{ "@type": "Plumber", openingHours: "Mo-Su 00:00-24:00" },
		]).some((issue) => issue.includes("Mo-Su")),
	)
	assert.ok(
		jsonLdOpeningHoursIssues([
			{
				"@type": "OpeningHoursSpecification",
				dayOfWeek: "Saturday",
				opens: "09:00",
				closes: "17:00",
			},
		]).some((issue) => issue.includes("Saturday")),
	)
})

test("same-page JSON-LD @id pointers must resolve", () => {
	const url = "https://www.wadesplumbingandseptic.com/a-guide"
	assert.deepEqual(
		jsonLdBrokenSamePageIdIssues(
			[
				{
					"@type": ["BlogPosting", "Article"],
					"@id": `${url}#article`,
					author: { "@id": businessId },
					publisher: { "@id": businessId },
					video: { "@id": `${url}#video` },
				},
				{
					"@type": "VideoObject",
					"@id": `${url}#video`,
					name: "Walkthrough",
				},
			],
			"/a-guide",
		),
		[],
	)
	assert.ok(
		jsonLdBrokenSamePageIdIssues(
			[
				{
					"@type": ["BlogPosting", "Article"],
					"@id": `${url}#article`,
					video: { "@id": `${url}#video` },
				},
			],
			"/a-guide",
		).some((issue) => issue.includes("#video")),
	)
})

test("nested OfferCatalog services only require a name", () => {
	assert.deepEqual(
		jsonLdRequiredFieldIssues({
			"@type": "Offer",
			itemOffered: {
				"@type": "Service",
				name: "Drain Cleaning",
				url: "https://www.wadesplumbingandseptic.com/service-offerings/drain-cleaning",
			},
		}),
		[],
	)
})

test("JSON-LD must not advertise a hidden quote form", () => {
	assert.deepEqual(jsonLdQuoteFormIssues(localBusinessJsonLd()), [])
	assert.deepEqual(
		jsonLdQuoteFormIssues(
			faqPageJsonLd([
				{
					question: "How do I get a quote?",
					answer: "Call 831.225.4344 or email support@wadesinc.io.",
				},
			]),
		),
		[],
	)
	assert.ok(
		jsonLdQuoteFormIssues({
			"@type": "FAQPage",
			mainEntity: [
				{
					"@type": "Question",
					name: "How do I get a quote?",
					acceptedAnswer: {
						"@type": "Answer",
						text: "Use the form on this page.",
					},
				},
			],
		}).some((issue) => issue.includes("quote form")),
	)
	assert.ok(
		jsonLdQuoteFormIssues({
			"@type": "LocalBusiness",
			potentialAction: { "@type": "ReserveAction" },
		}).some((issue) => issue.includes("potentialAction")),
	)
})

test("article JSON-LD requires a stable @id and a calendar-day dateModified", () => {
	assert.equal(
		articleJsonLd(document)["@id"],
		"https://www.wadesplumbingandseptic.com/drain-cleaning#article",
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "BlogPosting",
			headline: "A guide",
			image: "https://www.wadesplumbingandseptic.com/images/example.webp",
			url: "https://www.wadesplumbingandseptic.com/a-guide",
			datePublished: "2026-11-25",
			dateModified: "2026-11-25T18:00:00.000Z",
			author: { "@type": "Organization", name: "Wade's Plumbing & Septic" },
			"@id": "https://www.wadesplumbingandseptic.com/a-guide#article",
		}).some((issue) => issue.includes("calendar day")),
	)
})

test("visible breadcrumbs and BreadcrumbList must use the same labels", () => {
	const town = contentPageBreadcrumbs({
		slug: "service-area/felton-ca-plumbing-septic-services",
		title: "Plumber in Felton: septic inspection",
		heroTitle: "Plumber in Felton for septic inspection and engineered systems",
	})
	assert.deepEqual(
		town.map((item) => item.name),
		[
			"Home",
			"Service Areas",
			"Plumber in Felton for septic inspection and engineered systems",
		],
	)
	const faq = contentPageBreadcrumbs({ slug: "faq", title: "FAQ" })
	assert.deepEqual(
		faq.map((item) => item.name),
		["Home", "About Us", "FAQ"],
	)
	const compareGuide = contentPageBreadcrumbs({
		slug: "compare/conventional-vs-engineered-septic",
		title: "Conventional vs Engineered Septic in Santa Cruz County",
	})
	assert.deepEqual(
		compareGuide.map((item) => ({ name: item.name, path: item.path })),
		[
			{ name: "Home", path: "/" },
			{ name: "Compare Guides", path: "/compare" },
			{
				name: "Conventional vs Engineered Septic in Santa Cruz County",
				path: "/compare/conventional-vs-engineered-septic",
			},
		],
	)
	const service = servicePageBreadcrumbs({
		slug: "engineered-septic-system-installation",
		title: "Engineered Septic System Installation in Santa Cruz County",
		heroTitle: "Engineered Septic Installation in Santa Cruz County",
	})
	assert.equal(
		service.at(-1)?.name,
		"Engineered Septic Installation in Santa Cruz County",
	)
	const jsonLd = breadcrumbJsonLd(town)
	assert.deepEqual(
		breadcrumbJsonLdMatchIssues(
			collectJsonLdNodes(jsonLd),
			[
				{ name: "Home", href: "/" },
				{ name: "Service Areas", href: "/service-areas" },
				{
					name: "Plumber in Felton for septic inspection and engineered systems",
					href: null,
				},
			],
			"/service-area/felton-ca-plumbing-septic-services",
			"https://www.wadesplumbingandseptic.com",
		),
		[],
	)
	assert.ok(
		breadcrumbJsonLdMatchIssues(
			collectJsonLdNodes(jsonLd),
			[
				{ name: "Home", href: "/" },
				{ name: "Service Areas", href: "/service-areas" },
				{
					name: "Plumber in Felton: septic inspection",
					href: null,
				},
			],
			"/service-area/felton-ca-plumbing-septic-services",
			"https://www.wadesplumbingandseptic.com",
		).some((issue) => issue.includes("does not match visible")),
	)
	assert.deepEqual(
		rankedArchiveBreadcrumbs("tips", "popular").map((item) => item.name),
		["Home", "Expert Tips", "Most Popular Guides"],
	)
	assert.deepEqual(
		rankedArchiveBreadcrumbs("services", "trending").map((item) => [
			item.name,
			item.path,
		]),
		[
			["Home", "/"],
			["Services", "/services"],
			["Trending Services", "/services/trending"],
		],
	)
})

test("VideoObject requires name, thumbnailUrl, uploadDate, and duration", () => {
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "VideoObject",
			name: "A walkthrough",
		}).some((issue) => issue.includes("thumbnailUrl")),
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			"@type": "VideoObject",
			name: "A walkthrough",
			thumbnailUrl: ["https://i.ytimg.com/vi/X7WK43rkMis/maxresdefault.jpg"],
			uploadDate: "2026-12-12T17:38:05+00:00",
		}).some((issue) => issue.includes("duration")),
	)
	assert.deepEqual(
		jsonLdRequiredFieldIssues({
			"@type": "VideoObject",
			name: "A walkthrough",
			thumbnailUrl: ["https://i.ytimg.com/vi/X7WK43rkMis/maxresdefault.jpg"],
			uploadDate: "2026-12-12T17:38:05+00:00",
			duration: "PT24M37S",
		}),
		[],
	)
})

test("P-trap walkthrough VideoObject uses PT24M37S and the shared business @id", () => {
	const video = parsePostVideo({
		id: "X7WK43rkMis",
		name: "How a P-Trap Can Fail Even When Your Sink Drains Perfectly",
		description:
			"A P-trap holds water to keep sewer gas out. Your sink can drain perfectly and still lose that seal.",
		uploadDate: "2026-12-12T17:38:05+00:00",
		duration: "PT24M37S",
		creator: "Byron Wade",
		channelName: "Leaks & Logic",
		channelUrl: "https://www.youtube.com/@LeaksAndLogic",
		clips: [
			{
				name: "How an S-trap siphons",
				startOffset: 377,
				endOffset: 432,
			},
		],
	})
	assert.ok(video)
	const jsonLd = videoObjectJsonLd(
		{ slug: "how-a-p-trap-can-fail-even-when-your-sink-drains" },
		video,
	)
	assert.equal(jsonLd.duration, "PT24M37S")
	assert.equal(jsonLd.publisher["@id"], businessId)
	assert.deepEqual(jsonLdRequiredFieldIssues(jsonLd), [])
	assert.deepEqual(jsonLdTypeIssues(jsonLd), [])
	assert.equal(
		jsonLd.hasPart[0]?.url,
		"https://www.youtube.com/watch?v=X7WK43rkMis&t=377s",
	)
})

test("Frozen pipes v2 VideoObject uses PT14M10S and the shared business @id", () => {
	const frozen = leaksAndLogicEpisodes.find(
		(episode) =>
			episode.slug === "frozen-pipes-why-they-burst-where-theres-no-ice",
	)
	assert.ok(frozen)
	const jsonLd = videoObjectJsonLd({ slug: frozen.slug }, frozen.video)
	assert.equal(jsonLd.duration, "PT14M10S")
	assert.equal(jsonLd.uploadDate, "2026-12-19T12:47:24+00:00")
	assert.equal(jsonLd.contentUrl, "https://www.youtube.com/watch?v=6vpSebms0B0")
	assert.equal(jsonLd.embedUrl, "https://www.youtube.com/embed/6vpSebms0B0")
	assert.equal(
		jsonLd.thumbnailUrl[0],
		"https://i.ytimg.com/vi/6vpSebms0B0/maxresdefault.jpg",
	)
	assert.equal(jsonLd.publisher["@id"], businessId)
	assert.deepEqual(jsonLdRequiredFieldIssues(jsonLd), [])
	assert.deepEqual(jsonLdTypeIssues(jsonLd), [])
	assert.equal(
		jsonLd.hasPart[1]?.url,
		"https://www.youtube.com/watch?v=6vpSebms0B0&t=361s",
	)
	assert.equal(
		jsonLd.hasPart[2]?.url,
		"https://www.youtube.com/watch?v=6vpSebms0B0&t=726s",
	)
})

test("PRV VideoObject uses PT14M8S, exact uploadDate, and ten chapter Clips", () => {
	const prv = leaksAndLogicEpisodes.find(
		(episode) => episode.slug === "how-a-pressure-reducing-valve-works",
	)
	assert.ok(prv)
	const jsonLd = videoObjectJsonLd({ slug: prv.slug }, prv.video)
	assert.equal(jsonLd.duration, "PT14M8S")
	assert.equal(jsonLd.uploadDate, "2026-12-19T14:00:33+00:00")
	assert.equal(jsonLd.contentUrl, "https://www.youtube.com/watch?v=LNaVrshPBxU")
	assert.equal(jsonLd.embedUrl, "https://www.youtube.com/embed/LNaVrshPBxU")
	assert.equal(
		jsonLd.thumbnailUrl[0],
		"https://i.ytimg.com/vi/LNaVrshPBxU/maxresdefault.jpg",
	)
	assert.equal(jsonLd.publisher["@id"], businessId)
	assert.deepEqual(jsonLdRequiredFieldIssues(jsonLd), [])
	assert.deepEqual(jsonLdTypeIssues(jsonLd), [])
	assert.equal(jsonLd.hasPart.length, 10)
	assert.equal(jsonLd.hasPart[0]?.name, "What's standing in between")
	assert.equal(jsonLd.hasPart[0]?.startOffset, 0)
	assert.equal(jsonLd.hasPart[0]?.endOffset, 30)
	assert.equal(jsonLd.hasPart[9]?.name, "The one honest test")
	assert.equal(jsonLd.hasPart[9]?.startOffset, 789)
	assert.equal(jsonLd.hasPart[9]?.endOffset, 848)
	assert.equal(
		jsonLd.hasPart[9]?.url,
		"https://www.youtube.com/watch?v=LNaVrshPBxU&t=789s",
	)
})

test("pressure vs flow VideoObject uses PT10M58S, exact uploadDate, and ten chapter Clips", () => {
	const episode = leaksAndLogicEpisodes.find(
		(item) => item.slug === "low-water-pressure-vs-low-flow-gauge-and-bucket",
	)
	assert.ok(episode)
	const jsonLd = videoObjectJsonLd({ slug: episode.slug }, episode.video)
	assert.equal(jsonLd.duration, "PT10M58S")
	assert.equal(jsonLd.uploadDate, "2026-12-26T14:00:34+00:00")
	assert.equal(jsonLd.contentUrl, "https://www.youtube.com/watch?v=4yWOBAXPCeM")
	assert.equal(jsonLd.embedUrl, "https://www.youtube.com/embed/4yWOBAXPCeM")
	assert.equal(
		jsonLd.thumbnailUrl[0],
		"https://i.ytimg.com/vi/4yWOBAXPCeM/maxresdefault.jpg",
	)
	assert.equal(jsonLd.publisher["@id"], businessId)
	assert.deepEqual(jsonLdRequiredFieldIssues(jsonLd), [])
	assert.deepEqual(jsonLdTypeIssues(jsonLd), [])
	assert.equal(jsonLd.hasPart.length, 10)
	assert.equal(jsonLd.hasPart[0]?.name, "60 PSI and a weak shower")
	assert.equal(jsonLd.hasPart[0]?.startOffset, 0)
	assert.equal(jsonLd.hasPart[0]?.endOffset, 39)
	assert.equal(jsonLd.hasPart[9]?.name, "How to check your own house")
	assert.equal(jsonLd.hasPart[9]?.startOffset, 587)
	assert.equal(jsonLd.hasPart[9]?.endOffset, 658)
	assert.equal(
		jsonLd.hasPart[9]?.url,
		"https://www.youtube.com/watch?v=4yWOBAXPCeM&t=587s",
	)
})

test("hose bibb vacuum breaker VideoObject uses PT10M44S, exact uploadDate, and ten chapter Clips", () => {
	const episode = leaksAndLogicEpisodes.find(
		(item) => item.slug === "how-a-hose-bibb-vacuum-breaker-works",
	)
	assert.ok(episode)
	const jsonLd = videoObjectJsonLd({ slug: episode.slug }, episode.video)
	assert.equal(jsonLd.duration, "PT10M44S")
	assert.equal(jsonLd.uploadDate, "2026-12-21T02:00:20+00:00")
	assert.equal(jsonLd.contentUrl, "https://www.youtube.com/watch?v=RYx1hHk6wVM")
	assert.equal(jsonLd.embedUrl, "https://www.youtube.com/embed/RYx1hHk6wVM")
	assert.equal(
		jsonLd.thumbnailUrl[0],
		"https://i.ytimg.com/vi/RYx1hHk6wVM/maxresdefault.jpg",
	)
	assert.equal(jsonLd.publisher["@id"], businessId)
	assert.deepEqual(jsonLdRequiredFieldIssues(jsonLd), [])
	assert.deepEqual(jsonLdTypeIssues(jsonLd), [])
	assert.equal(jsonLd.hasPart.length, 10)
	assert.equal(jsonLd.hasPart[0]?.name, "The fitting on your faucet")
	assert.equal(jsonLd.hasPart[0]?.startOffset, 0)
	assert.equal(jsonLd.hasPart[0]?.endOffset, 52)
	assert.equal(jsonLd.hasPart[9]?.name, "What to check at your faucet")
	assert.equal(jsonLd.hasPart[9]?.startOffset, 574)
	assert.equal(jsonLd.hasPart[9]?.endOffset, 644)
	assert.equal(
		jsonLd.hasPart[9]?.url,
		"https://www.youtube.com/watch?v=RYx1hHk6wVM&t=574s",
	)
})

test("Leaks & Logic VideoObjects share /#business and required video fields", () => {
	assert.equal(leaksAndLogicEpisodes.length, 6)
	for (const episode of leaksAndLogicEpisodes) {
		const jsonLd = videoObjectJsonLd({ slug: episode.slug }, episode.video)
		assert.equal(jsonLd["@type"], "VideoObject")
		assert.equal(jsonLd.publisher["@id"], businessId)
		assert.equal(jsonLd.creator["@id"], founderPersonId)
		assert.equal(jsonLd.creator.name, "Byron Wade")
		assert.ok(jsonLd.creator.sameAs.includes(leaksAndLogicChannel.url))
		assert.ok(jsonLd.creator.sameAs.includes(episode.video.channelUrl))
		assert.equal(
			jsonLd.contentUrl,
			`https://www.youtube.com/watch?v=${episode.video.id}`,
		)
		assert.equal(
			jsonLd.embedUrl,
			`https://www.youtube.com/embed/${episode.video.id}`,
		)
		assert.equal(
			jsonLd.thumbnailUrl[0],
			`https://i.ytimg.com/vi/${episode.video.id}/maxresdefault.jpg`,
		)
		assert.match(jsonLd.uploadDate, /^\d{4}-\d{2}-\d{2}/)
		assert.deepEqual(jsonLdRequiredFieldIssues(jsonLd), [])
		assert.deepEqual(jsonLdTypeIssues(jsonLd), [])
		assert.doesNotMatch(jsonLd.name, /master plumber/i)
	}

	const bySlug = Object.fromEntries(
		leaksAndLogicEpisodes.map((episode) => [episode.slug, episode.video]),
	)
	assert.equal(bySlug["why-does-my-sink-smell-like-sewer"]?.id, "X7WK43rkMis")
	assert.equal(
		bySlug["why-does-my-sink-smell-like-sewer"]?.duration,
		"PT24M37S",
	)
	assert.equal(
		bySlug["frozen-pipes-why-they-burst-where-theres-no-ice"]?.id,
		"6vpSebms0B0",
	)
	assert.equal(
		bySlug["frozen-pipes-why-they-burst-where-theres-no-ice"]?.duration,
		"PT14M10S",
	)
	assert.equal(
		bySlug["frozen-pipes-why-they-burst-where-theres-no-ice"]?.uploadDate,
		"2026-12-19T12:47:24+00:00",
	)
	assert.equal(
		bySlug["pex-pinhole-leaks-why-a-second-leak-shows-up"]?.id,
		"UlqhvQU4y0o",
	)
	assert.equal(
		bySlug["pex-pinhole-leaks-why-a-second-leak-shows-up"]?.duration,
		"PT28M50S",
	)
	assert.equal(bySlug["how-a-pressure-reducing-valve-works"]?.id, "LNaVrshPBxU")
	assert.equal(
		bySlug["how-a-pressure-reducing-valve-works"]?.duration,
		"PT14M8S",
	)
	assert.equal(
		bySlug["how-a-pressure-reducing-valve-works"]?.uploadDate,
		"2026-12-19T14:00:33+00:00",
	)
	assert.equal(bySlug["how-a-pressure-reducing-valve-works"]?.clips.length, 10)
	assert.equal(
		bySlug["how-a-hose-bibb-vacuum-breaker-works"]?.id,
		"RYx1hHk6wVM",
	)
	assert.equal(
		bySlug["how-a-hose-bibb-vacuum-breaker-works"]?.duration,
		"PT10M44S",
	)
	assert.equal(
		bySlug["how-a-hose-bibb-vacuum-breaker-works"]?.uploadDate,
		"2026-12-21T02:00:20+00:00",
	)
	assert.equal(bySlug["how-a-hose-bibb-vacuum-breaker-works"]?.clips.length, 10)
	assert.equal(
		bySlug["low-water-pressure-vs-low-flow-gauge-and-bucket"]?.id,
		"4yWOBAXPCeM",
	)
	assert.equal(
		bySlug["low-water-pressure-vs-low-flow-gauge-and-bucket"]?.duration,
		"PT10M58S",
	)
	assert.equal(
		bySlug["low-water-pressure-vs-low-flow-gauge-and-bucket"]?.uploadDate,
		"2026-12-26T14:00:34+00:00",
	)
	assert.equal(
		bySlug["low-water-pressure-vs-low-flow-gauge-and-bucket"]?.clips.length,
		10,
	)
})

test("Leaks & Logic episode catalog matches post video frontmatter", () => {
	for (const episode of leaksAndLogicEpisodes) {
		const raw = readFileSync(`content/posts/${episode.slug}.md`, "utf8")
		const { data } = matter(raw)
		const video = parsePostVideo(data.video)
		assert.ok(video, episode.slug)
		assert.equal(video.id, episode.video.id)
		assert.equal(video.duration, episode.video.duration)
		assert.equal(video.uploadDate, episode.video.uploadDate)
		assert.deepEqual(video.clips, episode.video.clips)
		assert.ok(
			raw.includes(`https://www.youtube.com/watch?v=${episode.video.id}`),
			`${episode.slug} missing matching YouTube watch URL`,
		)
		assert.doesNotMatch(raw, /QiTK1oCUnjQ/)
	}
})

test("founder Person schema attributes Leaks & Logic, not business profiles", () => {
	const person = founderPersonJsonLd()
	const business = localBusinessJsonLd()
	assert.equal(person["@id"], founderPersonId)
	assert.equal(person["@id"], canonicalFounderPersonId)
	assert.equal(person.name, "Byron Wade")
	assert.equal(person.jobTitle, "Founder")
	assert.deepEqual(person.worksFor, { "@id": businessId })
	assert.deepEqual(person.affiliation, { "@id": businessId })
	assert.deepEqual(person.sameAs, [
		leaksAndLogicChannel.url,
		leaksAndLogicChannel.handleUrl,
	])
	assert.equal(
		leaksAndLogicChannel.url,
		"https://www.youtube.com/channel/UCF9VyM1_XVkYiZ0eK-QRd5Q",
	)
	assert.deepEqual(business.founder, { "@id": founderPersonId })
	assert.equal(business.sameAs.join(" ").includes("youtube.com"), false)
	assert.deepEqual(jsonLdRequiredFieldIssues(person), [])
	assert.deepEqual(jsonLdRequiredFieldIssues(business), [])
	assert.deepEqual(jsonLdTypeIssues(person), [])
	assert.deepEqual(
		jsonLdBrokenSamePageIdIssues(
			[...collectJsonLdNodes(business), ...collectJsonLdNodes(person)],
			"/",
		),
		[],
	)
})

test("/about-us emits AboutPage connected to LocalBusiness and the founder Person", () => {
	const about = aboutPageJsonLd({
		...document,
		slug: "about-us",
		title: "About Us",
		description:
			"Family-owned plumbing and septic company serving Santa Cruz County.",
	})
	assert.equal(about["@type"], "AboutPage")
	assert.equal(about["@id"], `${about.url}#webpage`)
	assert.equal(about.url, "https://www.wadesplumbingandseptic.com/about-us")
	assert.deepEqual(about.about, { "@id": businessId })
	assert.deepEqual(about.mainEntity, { "@id": businessId })
	assert.deepEqual(about.mentions, { "@id": founderPersonId })
	assert.deepEqual(about.isPartOf, { "@id": websiteId })
	assert.deepEqual(jsonLdRequiredFieldIssues(about), [])
	assert.deepEqual(jsonLdTypeIssues(about), [])
	assert.deepEqual(
		jsonLdBrokenSamePageIdIssues(
			[
				...collectJsonLdNodes(about),
				...collectJsonLdNodes(localBusinessJsonLd()),
				...collectJsonLdNodes(founderPersonJsonLd()),
			],
			"/about-us",
		),
		[],
	)
})

test("/contact emits ContactPage connected to LocalBusiness phone, email, and hours", () => {
	const contact = contactPageJsonLd({
		...document,
		slug: "contact",
		title: "Contact Us",
		description:
			"Call 831.225.4344 or email support@wadesinc.io during weekday hours.",
	})
	const business = localBusinessJsonLd()
	assert.equal(contact["@type"], "ContactPage")
	assert.equal(contact["@id"], `${contact.url}#webpage`)
	assert.equal(contact.url, "https://www.wadesplumbingandseptic.com/contact")
	assert.deepEqual(contact.about, { "@id": businessId })
	assert.deepEqual(contact.mainEntity, { "@id": businessId })
	assert.deepEqual(contact.isPartOf, { "@id": websiteId })
	assert.equal("contactPoint" in contact, false)
	assert.equal(business.telephone, siteConfig.phoneE164)
	assert.equal(business.email, siteConfig.email)
	assert.equal(business.openingHours, "Mo-Fr 09:00-17:00")
	assert.equal(business.contactPoint["@type"], "ContactPoint")
	assert.equal(business.contactPoint.telephone, business.telephone)
	assert.equal(business.contactPoint.email, business.email)
	assert.equal(business.contactPoint.contactType, "customer service")
	assert.deepEqual(
		business.contactPoint.hoursAvailable,
		business.openingHoursSpecification[0],
	)
	assert.equal("@id" in business.contactPoint, false)
	assert.deepEqual(jsonLdRequiredFieldIssues(business), [])
	assert.deepEqual(jsonLdRequiredFieldIssues(contact), [])
	assert.deepEqual(jsonLdTypeIssues(contact), [])
	assert.deepEqual(
		jsonLdBrokenSamePageIdIssues(
			[...collectJsonLdNodes(contact), ...collectJsonLdNodes(business)],
			"/contact",
		),
		[],
	)
	assert.deepEqual(
		jsonLdIdConflictIssues(
			[...collectJsonLdNodes(contact), ...collectJsonLdNodes(business)],
			"/contact",
		),
		[],
	)
	assert.ok(
		jsonLdRequiredFieldIssues({
			...contact,
			contactPoint: {
				"@type": "ContactPoint",
				telephone: siteConfig.phoneE164,
			},
		}).some((issue) => issue.includes("contactPoint belongs on LocalBusiness")),
	)
})

test("unparseable ld+json blocks are reported", () => {
	const html = `<script type="application/ld+json">{not json</script>`
	const issues = jsonLdParseIssues(parseJsonLdScripts(html), "/broken")
	assert.ok(issues.some((issue) => issue.includes("does not parse")))
})

test("JSON-LD @id reuse is a conflict only when types or scalars disagree", () => {
	const business = localBusinessJsonLd()
	const service = serviceJsonLd(document)
	const article = articleJsonLd(document)
	assert.deepEqual(
		jsonLdIdConflictIssues(
			[
				...collectJsonLdNodes(business),
				...collectJsonLdNodes(service),
				...collectJsonLdNodes(article),
			],
			"/drain-cleaning",
		),
		[],
	)
	assert.ok(
		jsonLdIdConflictIssues(
			[
				{
					"@type": "Service",
					"@id": "https://www.wadesplumbingandseptic.com/#business",
					name: "Drain Cleaning",
				},
				{
					"@type": "Plumber",
					"@id": "https://www.wadesplumbingandseptic.com/#business",
					name: "Wade's Plumbing & Septic",
				},
			],
			"/conflict",
		).some((issue) => issue.includes("mixes types")),
	)
	assert.ok(
		jsonLdIdConflictIssues(
			[
				{
					"@type": "Place",
					"@id":
						"https://www.wadesplumbingandseptic.com/service-area/felton-ca-plumbing-septic-services#area",
					name: "Felton",
				},
				{
					"@type": "Place",
					"@id":
						"https://www.wadesplumbingandseptic.com/service-area/felton-ca-plumbing-septic-services#area",
					name: "Santa Cruz",
				},
			],
			"/conflict",
		).some((issue) => issue.includes("conflicting name")),
	)
})

test("JsonLd inserts graphs through useServerInsertedHTML and returns null", () => {
	const insert = readFileSync("components/json-ld-insert.tsx", "utf8")
	const wrapper = readFileSync("components/json-ld.tsx", "utf8")
	assert.match(insert, /useServerInsertedHTML/)
	assert.match(insert, /return null/)
	assert.match(insert, /application\/ld\+json/)
	assert.match(wrapper, /stashJsonLd/)
	assert.match(wrapper, /JsonLdInsert/)
	assert.match(insert, /usePathname/)
	assert.match(insert, /FLUSH_WINDOW_MS/)
})

test("homepage JSON-LD parses, names the canonical business, and stays under 15 KB", () => {
	const layout = sitewideJsonLd()
	const page = [
		faqPageJsonLd(faqs),
		breadcrumbJsonLd([{ name: "Home", path: "/" }]),
	]
	const bytes = jsonLdPayloadBytes(layout) + jsonLdPayloadBytes(page)
	assert.ok(
		bytes <= HOMEPAGE_JSON_LD_BUDGET_BYTES,
		`homepage JSON-LD is ${bytes} bytes (budget ${HOMEPAGE_JSON_LD_BUDGET_BYTES})`,
	)
	assert.ok(faqs.length <= 20, `homepage FAQ has ${faqs.length} questions`)
	assert.ok(
		!faqs.some((faq) =>
			/hydro jetting|leak detection|pipe repair/i.test(faq.question),
		),
		"homepage FAQ must not dump every service Q and A",
	)

	const html = [layout, page]
		.map(
			(graph) =>
				`<script type="application/ld+json">${JSON.stringify(graph)}</script>`,
		)
		.join("")
	const issues = jsonLdParseIssues(parseJsonLdScripts(html), "/")
	assert.deepEqual(issues, [])

	const nodes = [layout, page].flatMap((graph) => collectJsonLdNodes(graph))
	const business = nodes.find(
		(node) => typeof node["@id"] === "string" && node["@id"] === businessId,
	)
	assert.ok(business, "homepage graph must include /#business")
	assert.equal(business?.name, "Wade's Plumbing & Septic")
	assert.equal(business?.telephone, "+18312254344")
	assert.deepEqual(business?.founder, { "@id": founderPersonId })
	assert.equal(
		nodes.some(
			(node) => node["@type"] === "Person" && node["@id"] === founderPersonId,
		),
		false,
		"homepage keeps the founder Person as an @id pointer",
	)

	const cslb = nodes.find(
		(node) =>
			typeof node["@id"] === "string" && node["@id"] === cslbOrganizationId,
	)
	assert.ok(cslb, "homepage graph must include the CSLB organization node")
	assert.equal(cslb?.name, "Contractors State License Board")
	const credentials = business?.hasCredential
	assert.ok(Array.isArray(credentials) && credentials.length >= 2)
	for (const credential of credentials) {
		assert.deepEqual((credential as { recognizedBy: unknown }).recognizedBy, {
			"@id": cslbOrganizationId,
		})
	}
})

test("knowsAbout topics are Thing nodes with verified Wikidata sameAs", () => {
	const about = localBusinessJsonLd().knowsAbout
	assert.equal(about.length, plumbingTopicEntities.length)
	assert.deepEqual(
		about.map((item) => item.name),
		knowsAboutNames(),
	)
	for (const [index, item] of about.entries()) {
		const topic = plumbingTopicEntities[index]!
		assert.equal(item["@type"], "Thing")
		assert.equal(item.sameAs, wikidataUrl(topic.wikidataId))
		assert.match(item.sameAs, /^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/)
		assert.doesNotMatch(item.name, /pumping/i)
	}
	const homepage = sitewideJsonLd()
	const homepageBusiness = homepage.find(
		(node) =>
			typeof node === "object" &&
			node !== null &&
			"knowsAbout" in node &&
			Array.isArray((node as { knowsAbout?: unknown }).knowsAbout),
	) as { knowsAbout: Array<{ sameAs: string }> } | undefined
	assert.ok(homepageBusiness)
	const homepageAbout = homepageBusiness.knowsAbout
	assert.ok(
		homepageAbout.every((item) => item.sameAs.includes("wikidata.org")),
		"homepage knowsAbout must stay compact (Wikidata only)",
	)
	assert.ok(
		homepageAbout.every((item) => !item.sameAs.includes("wikipedia.org")),
	)
})

test("town Place nodes carry verified Wikidata and Wikipedia sameAs", () => {
	assert.equal(
		Object.keys(townEntities).length,
		serviceAreaLocations.length,
		"every mapped town needs a verified entity",
	)
	for (const location of serviceAreaLocations) {
		const sameAs = townPlaceSameAs(location.slug)
		assert.ok(sameAs, location.slug)
		assert.equal(sameAs.length, 2, location.slug)
		assert.match(sameAs[0]!, /^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/)
		assert.match(sameAs[1]!, /^https:\/\/en\.wikipedia\.org\/wiki\//)
		const entity = townEntities[location.slug as keyof typeof townEntities]
		assert.equal(sameAs[1], wikipediaUrl(entity.wikipediaTitle))
		const place = serviceAreaPlaceJsonLd(location)
		assert.deepEqual(place.sameAs, sameAs)
	}
	const layout = localBusinessJsonLd(undefined, {
		offerCatalog: "ref",
		areaServed: "ref",
	})
	for (const area of layout.areaServed) {
		assert.equal("sameAs" in area, false, "homepage areaServed stays @id refs")
	}
})

test("service-offering Service JSON-LD uses verified Wikidata sameAs only", () => {
	const topicNames = new Set(plumbingTopicEntities.map((topic) => topic.name))
	const listed = new Set(listedServicePages().map((service) => service.slug))
	for (const [slug, name] of Object.entries(serviceOfferingTopicNameBySlug)) {
		assert.ok(listed.has(slug), `${slug} is not a live service page`)
		assert.ok(topicNames.has(name), `${slug} uses unverified topic ${name}`)
		const topic = serviceOfferingTopic(slug)
		assert.ok(topic, slug)
		assert.equal(topic.name, name, slug)
		assert.equal(serviceOfferingSameAs(slug), wikidataUrl(topic.wikidataId))
	}

	const drain = serviceJsonLd(document)
	assert.equal(drain.sameAs, wikidataUrl("Q3951623"))
	assert.equal(drain.serviceType, "Drain Cleaning")

	const hydro = serviceJsonLd({
		...document,
		slug: "hydro-jetting",
		title: "Hydro Jetting",
	})
	assert.equal("sameAs" in hydro, false, "hydro-jetting has no verified Q-ID")

	const inspectionPost = serviceJsonLd(
		{
			...document,
			slug: "santa-cruz-septic-inspection-at-sale",
			title: "Santa Cruz septic inspection at sale",
		},
		{
			pathname: "/santa-cruz-septic-inspection-at-sale",
			serviceType: "Septic inspection",
		},
	)
	assert.equal(
		"sameAs" in inspectionPost,
		false,
		"non-offering Service pages do not guess a Q-ID",
	)

	const catalog = listedServiceEntry({
		slug: "drain-cleaning",
		title: "Drain Cleaning",
		description: "Drain cleaning in Santa Cruz County.",
	})
	assert.equal(
		"sameAs" in catalog,
		false,
		"homepage catalog listings stay compact",
	)
})
