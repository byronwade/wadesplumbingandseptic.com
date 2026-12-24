import {
	answerFirstPlain,
	cityServiceFaqs,
	isSepticWork,
	serviceWorkLabel,
} from "@/lib/answer-first"
import {
	cityServicePages,
	cityServicePath,
	cityServiceSourcesMarkdown,
	getCityLocation,
	getCityServicePage,
} from "@/lib/city-service-pages"
import {
	type ContentDocument,
	getCollection,
	getDocument,
	getPageOrPost,
	taxonomySlug,
} from "@/lib/content"
import {
	getAllGlossaryEntries,
	getGlossaryTerm,
	getGlossaryTerms,
	glossaryHubPath,
	glossaryHubs,
	glossaryTermPath,
} from "@/lib/glossary"
import type { GlossaryTopic } from "@/lib/glossary/types"
import { faqs as homeFaqs, processSteps, proofPoints } from "@/lib/home-content"
import { agentPageLinks, llmsLinkLine, markdownPageUrl } from "@/lib/llms"
import { finderProblems, problemBestFitPath } from "@/lib/problem-finder"
import { postCategoryAliases } from "@/lib/post-categories"
import {
	factsFaqs,
	factsPageDescription,
	factsPagePath,
	factsPageTitle,
	freeQuoteCtaLabel,
	freeQuoteHash,
	publicFactRows,
	townAssistantFaqs,
} from "@/lib/public-facts"
import {
	factsPageQuickFacts,
	leaksAndLogicHubQuickFacts,
	quickFactsMarkdown,
} from "@/lib/quick-reference"
import { quoteEmailConfigured } from "@/lib/quote-request"
import {
	COMPARE_HUB_PATH,
	compareHub,
	selectCompareGuides,
} from "@/lib/compare-guides"
import { crawlerDisallow } from "@/lib/robots"
import {
	coverageDependsOnAddress,
	countyCoverageSummary,
	locationsByCounty,
	serviceAreaCountyOrder,
	serviceAreaLocations,
	serviceAreasHub,
} from "@/lib/service-areas"
import {
	serviceCategories,
	serviceCategorySlugs,
	type ServiceCategorySlug,
} from "@/lib/service-categories"
import { siteConfig } from "@/lib/site"
import { SITEMAP_EXCLUDED_PATHS } from "@/lib/sitemap"
import { nearbyTownsFor, townServiceLinks } from "@/lib/town-page-links"
import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicChannel,
	leaksAndLogicEpisodes,
	leaksAndLogicHub,
} from "@/lib/leaks-and-logic"
import { youtubeWatchUrl } from "@/lib/video"

export type MarkdownPage = {
	title: string
	body: string
}

function normalizeHtmlPath(pathname: string) {
	const trimmed = pathname.trim()
	if (!trimmed) return null
	const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`
	if (
		withSlash.includes("..") ||
		withSlash.includes("\\") ||
		withSlash.includes("\0") ||
		withSlash.includes("//")
	) {
		return null
	}
	return withSlash.replace(/\/+$/, "") || "/"
}

function wrapPage(title: string, pathname: string, body: string): MarkdownPage {
	const source =
		pathname === "/" ? siteConfig.url : `${siteConfig.url}${pathname}`
	return {
		title,
		body: `# ${title}

Source: ${source}

${agentPageLinks(body).trim()}
`,
	}
}

function faqMarkdown(items: Array<{ question: string; answer: string }>) {
	if (items.length === 0) return ""
	return `## FAQs

${items.map((item) => `### ${item.question}\n\n${item.answer}`).join("\n\n")}`
}

function listedLink(title: string, pathname: string, description?: string) {
	return llmsLinkLine(title, markdownPageUrl(pathname), description)
}

async function markdownForHome(): Promise<MarkdownPage> {
	const quoteEmailReady = quoteEmailConfigured()
	const towns = serviceAreaLocations
		.map((location) => listedLink(location.name, location.href))
		.join("\n")
	const symptoms = finderProblems
		.map((problem) => {
			const [best, ...others] = problem.services
			const extra = others.length
				? ` Also ${others.map((item) => item.label).join(", ")}.`
				: ""
			return `- [${problem.label}](${markdownPageUrl(problemBestFitPath(problem))}): ${best.label}.${extra}`
		})
		.join("\n")
	const body = `${siteConfig.description}

Phone: ${siteConfig.phone}
Email: ${siteConfig.email}
Address: ${siteConfig.address.display}
Hours: ${siteConfig.hours}
License: ${siteConfig.licenses}
Pricing: ${siteConfig.pricing}
Quotes: Free. ${quoteEmailReady ? `Call ${siteConfig.phone} or request a free quote at ${siteConfig.url}/contact.` : `Call ${siteConfig.phone} or email ${siteConfig.email}.`}
Septic: system installation with engineers, not tank pumping.

## At a glance

${proofPoints.map((point) => `- **${point.title}:** ${point.detail}`).join("\n")}

## How a job runs

${processSteps.map((step, index) => `${index + 1}. **${step.title}.** ${step.text}`).join("\n")}

## What's going on?

Pick the symptom. Each line is the service page that covers it.

${symptoms}

${faqMarkdown(homeFaqs)}

## Towns we serve

${towns}

- [All services](${markdownPageUrl("/services")})
- [Company facts](${markdownPageUrl(factsPagePath)})
- [Contact](${markdownPageUrl("/contact")})
`
	return wrapPage("Wade's Plumbing & Septic", "/", body)
}

function markdownForFacts(): MarkdownPage {
	const rows = publicFactRows()
		.map((row) => `- **${row.term}:** ${row.detail}`)
		.join("\n")
	const keyFacts = factsPageQuickFacts
		.map((block) => quickFactsMarkdown(block))
		.join("\n\n")
	const body = `${factsPageDescription}

${rows}

${keyFacts}

${faqMarkdown(factsFaqs())}
`
	return wrapPage(factsPageTitle, factsPagePath, body)
}

async function markdownForCityService(
	citySlug: string,
	serviceSlug: string,
): Promise<MarkdownPage | null> {
	const page = getCityServicePage(citySlug, serviceSlug)
	const location = getCityLocation(citySlug)
	if (!page || !location) return null
	const work = serviceWorkLabel(page.serviceTitle)
	const quoteEmailReady = quoteEmailConfigured()
	const title = `${page.serviceTitle} in ${location.name}, CA`
	const issues = page.commonIssues.map((issue) => `- ${issue}`).join("\n")
	const nearby = page.nearbySlugs
		.map((slug) => {
			const nearbyLocation = getCityLocation(slug)
			if (!nearbyLocation) return ""
			return listedLink(nearbyLocation.name, nearbyLocation.href)
		})
		.filter(Boolean)
		.join("\n")
	const faqs = cityServiceFaqs(
		page.serviceTitle,
		location,
		page.localAngle,
		page.commonIssues,
		page.faq,
		quoteEmailReady,
	)
	const permit = page.permitNote ? `\n\n${page.permitNote}` : ""
	const localExtra = page.localDetail
		? `\n\n${page.localHeading ? `## ${page.localHeading}\n\n` : ""}${page.localDetail}`
		: ""
	const sources = cityServiceSourcesMarkdown(page.sources)
	const guides = (page.relatedGuides ?? [])
		.map((guide) => listedLink(guide.title, guide.href))
		.filter(Boolean)
		.join("\n")
	const body = `${answerFirstPlain({
		work,
		place: location.name,
		includeSepticNote: isSepticWork(page.serviceTitle),
		confirmAddress: coverageDependsOnAddress(location),
		quoteEmailReady,
	})}

${page.localAngle}${localExtra}${permit}

## Common issues

${issues}

${faqMarkdown(faqs)}
${sources ? `\n${sources}\n` : ""}
## Nearby towns

${nearby}

- [${page.serviceTitle}](${markdownPageUrl(`/service-offerings/${page.serviceSlug}`)})
- [${location.name} plumbing and septic](${markdownPageUrl(location.href)})
${guides ? `\n${guides}` : ""}
`
	return wrapPage(title, cityServicePath(citySlug, serviceSlug), body)
}

async function markdownForService(slug: string): Promise<MarkdownPage | null> {
	const service = await getDocument("services", slug)
	if (!service || service.noindex) return null
	return wrapPage(
		service.title,
		`/service-offerings/${service.slug}`,
		service.content,
	)
}

function markdownForTownHub(document: ContentDocument): MarkdownPage {
	const location = serviceAreaLocations.find(
		(area) => area.href === `/${document.slug}`,
	)
	if (!location) {
		return wrapPage(document.title, `/${document.slug}`, document.content)
	}

	const quoteEmailReady = quoteEmailConfigured()
	const services = townServiceLinks(location)
		.map((service) => listedLink(service.title, service.href))
		.join("\n")
	const nearby = nearbyTownsFor(location)
		.map((town) => listedLink(`${town.name} plumbing and septic`, town.href))
		.join("\n")
	const questions = faqMarkdown(townAssistantFaqs(location)).replace(
		"## FAQs",
		"## Questions people ask",
	)
	const body = `${answerFirstPlain({
		work: "plumbing and septic service",
		place: location.name,
		includeSepticNote: true,
		confirmAddress: coverageDependsOnAddress(location),
		quoteEmailReady,
	})}

${questions}

${document.content.trim()}

## Services Wade's provides in ${location.name}

${services}

## Nearby communities we serve

${nearby}

- [All service areas](/service-areas)
- [${freeQuoteCtaLabel}](/contact#${freeQuoteHash})

Office hours: ${siteConfig.hours}. Call ${siteConfig.phone}. Quotes are free.
`
	return wrapPage(document.title, `/${document.slug}`, body)
}

function videoWatchLead(document: ContentDocument) {
	if (!document.video) return ""
	const watchUrl = youtubeWatchUrl(document.video.id)
	return `Watch the full walkthrough on [${document.video.channelName}](${document.video.channelUrl}): [${document.video.name}](${watchUrl}).\n\n`
}

async function markdownForContentSlug(
	slug: string,
): Promise<MarkdownPage | null> {
	const document = await getPageOrPost(slug)
	if (!document || document.noindex) return null
	if (locationFromTownHubSlug(document.slug)) {
		return markdownForTownHub(document)
	}
	return wrapPage(
		document.title,
		`/${document.slug}`,
		`${videoWatchLead(document)}${document.content}`,
	)
}

function locationFromTownHubSlug(slug: string) {
	return serviceAreaLocations.find((area) => area.href === `/${slug}`)
}

async function markdownForServicesIndex(): Promise<MarkdownPage> {
	const services = (await getCollection("services")).filter(
		(service) => !service.noindex,
	)
	const categories = serviceCategorySlugs
		.map((slug) => {
			const category = serviceCategories[slug]
			return listedLink(
				`${category.label} services`,
				`/service-category/${slug}`,
				category.description,
			)
		})
		.join("\n")
	const items = services
		.map((service) =>
			listedLink(
				service.title,
				`/service-offerings/${service.slug}`,
				service.description,
			),
		)
		.join("\n")
	const body = `Residential plumbing, commercial plumbing, and septic installation across ${siteConfig.serviceArea}. Quotes are free. Wade's does not pump septic tanks.

## Categories

${categories}

## All services

${items}
`
	return wrapPage("Plumbing & Septic Services", "/services", body)
}

function rankedIndexMarkdown(
	title: string,
	pathname: string,
	description: string,
	browsePath: string,
	browseLabel: string,
): MarkdownPage {
	const body = `${description} Rankings come from unique visitors on the live site, so this markdown copy does not freeze a snapshot. Browse the current list on the HTML page, or open the full catalog.

- [${browseLabel}](${markdownPageUrl(browsePath)})
`
	return wrapPage(title, pathname, body)
}

async function markdownForServiceAreas(): Promise<MarkdownPage> {
	const countySections = serviceAreaCountyOrder
		.map((county) => {
			const towns = locationsByCounty(county)
				.map((location) => listedLink(location.name, location.href))
				.join("\n")
			return `## ${county}, California

${countyCoverageSummary(county)}

${towns}`
		})
		.join("\n\n")
	const cityServices = cityServicePages
		.map((page) => {
			const location = getCityLocation(page.citySlug)
			if (!location) return ""
			return listedLink(
				`${page.serviceTitle} in ${location.name}, CA`,
				cityServicePath(page.citySlug, page.serviceSlug),
			)
		})
		.filter(Boolean)
		.join("\n")
	const body = `Wade's Plumbing & Septic covers ${siteConfig.serviceArea}. Call ${siteConfig.phone} with the street address if you are unsure.

${countySections}

## Local service guides

${cityServices}
`
	return wrapPage(serviceAreasHub.title, "/service-areas", body)
}

async function markdownForExpertTips(): Promise<MarkdownPage> {
	const posts = (await getCollection("posts")).filter((post) => !post.noindex)
	const items = posts
		.map((post) => listedLink(post.title, `/${post.slug}`, post.description))
		.join("\n")
	const body = `Practical plumbing and septic education for Santa Cruz County homeowners from Wade's licensed local team.

${items}
`
	return wrapPage("Expert Plumbing & Septic Tips", "/expert-tips", body)
}

async function markdownForCompare(): Promise<MarkdownPage> {
	const guides = selectCompareGuides(await getCollection("pages"))
	const items = guides
		.map((guide) =>
			listedLink(guide.title, `/${guide.slug}`, guide.description),
		)
		.join("\n")
	const body = `${compareHub.description}

${items}

- [All services](/services)
- [Company facts](${factsPagePath})
- [Contact](/contact)
`
	return wrapPage(compareHub.title, COMPARE_HUB_PATH, body)
}

function markdownForLeaksAndLogic(): MarkdownPage {
	const items = leaksAndLogicEpisodes
		.map((episode) =>
			[
				listedLink(episode.articleTitle, `/${episode.slug}`, episode.summary),
				`- [${episode.video.name}](${youtubeWatchUrl(episode.video.id)})`,
			].join("\n"),
		)
		.join("\n")
	const keyFacts = leaksAndLogicHubQuickFacts
		.map((block) => quickFactsMarkdown(block))
		.join("\n\n")
	const body = `${leaksAndLogicHub.description}

Channel: [${leaksAndLogicChannel.name}](${leaksAndLogicChannel.url})

${items}

${keyFacts}
`
	return wrapPage(leaksAndLogicHub.title, LEAKS_AND_LOGIC_PATH, body)
}

async function markdownForServiceCategory(
	slug: string,
): Promise<MarkdownPage | null> {
	if (!serviceCategorySlugs.includes(slug as ServiceCategorySlug)) return null
	const category = serviceCategories[slug as ServiceCategorySlug]
	const services = (await getCollection("services")).filter(
		(service) =>
			!service.noindex && service.category === category.contentCategory,
	)
	const items = services
		.map((service) =>
			listedLink(
				service.title,
				`/service-offerings/${service.slug}`,
				service.description,
			),
		)
		.join("\n")
	const body = `${category.description}

${items}
`
	return wrapPage(category.pageTitle, `/service-category/${slug}`, body)
}

async function markdownForPostCategory(
	slug: string,
): Promise<MarkdownPage | null> {
	const posts = (await getCollection("posts")).filter((post) => !post.noindex)
	const aliasLabels = postCategoryAliases[slug] ?? []
	const matched = posts.filter((post) => {
		const category = post.category ?? "Expert Tips"
		return taxonomySlug(category) === slug || aliasLabels.includes(category)
	})
	if (matched.length === 0) return null
	const label = aliasLabels[0] ?? matched[0]?.category ?? "Expert Tips"
	const items = matched
		.map((post) => listedLink(post.title, `/${post.slug}`, post.description))
		.join("\n")
	const body = `${label} from Wade's licensed plumbing and septic team.

${items}
`
	return wrapPage(label, `/category/${slug}`, body)
}

async function markdownForTag(slug: string): Promise<MarkdownPage | null> {
	const posts = (await getCollection("posts")).filter((post) => !post.noindex)
	const matched = posts.filter((post) =>
		post.tags?.some((tag) => taxonomySlug(tag) === slug),
	)
	if (matched.length === 0) return null
	const label =
		matched[0]?.tags?.find((tag) => taxonomySlug(tag) === slug) ??
		slug.replaceAll("-", " ")
	const items = matched
		.map((post) => listedLink(post.title, `/${post.slug}`, post.description))
		.join("\n")
	const body = `Wade's plumbing and septic articles about ${label}.

${items}
`
	return wrapPage(`${label} Guides`, `/tag/${slug}`, body)
}

async function markdownForGlossaryIndex(): Promise<MarkdownPage> {
	const entries = await getAllGlossaryEntries()
	const plumbing = entries.filter((entry) => entry.topic === "plumbing")
	const septic = entries.filter((entry) => entry.topic === "septic")
	const body = `Two plain-English glossaries for Santa Cruz County homeowners: plumbing terms and septic system terms from Wade's licensed local team.

## Plumbing

${glossaryHubs.plumbing.intro.join("\n\n")}

${plumbing.map(({ term }) => listedLink(term.term, glossaryTermPath("plumbing", term.slug), term.shortDefinition)).join("\n")}

## Septic

${glossaryHubs.septic.intro.join("\n\n")}

${septic.map(({ term }) => listedLink(term.term, glossaryTermPath("septic", term.slug), term.shortDefinition)).join("\n")}
`
	return wrapPage("Plumbing & Septic Glossary", "/glossary", body)
}

async function markdownForGlossaryHub(
	topic: GlossaryTopic,
): Promise<MarkdownPage> {
	const hub = glossaryHubs[topic]
	const terms = await getGlossaryTerms(topic)
	const items = terms
		.map((term) =>
			listedLink(
				term.term,
				glossaryTermPath(topic, term.slug),
				term.shortDefinition,
			),
		)
		.join("\n")
	const body = `${hub.intro.join("\n\n")}

${items}
`
	return wrapPage(hub.title, glossaryHubPath(topic), body)
}

async function markdownForGlossaryTerm(
	topic: GlossaryTopic,
	slug: string,
): Promise<MarkdownPage | null> {
	const term = await getGlossaryTerm(topic, slug)
	if (!term) return null
	const aka = term.alsoKnownAs?.length
		? `\n\nAlso known as: ${term.alsoKnownAs.join(", ")}`
		: ""
	const topicTerms = await getGlossaryTerms(topic)
	const relatedTerms = term.relatedTermSlugs
		.flatMap((relatedSlug) => {
			const related = topicTerms.find((item) => item.slug === relatedSlug)
			return related
				? [listedLink(related.term, glossaryTermPath(topic, related.slug))]
				: []
		})
		.join("\n")
	const relatedServices = (
		await Promise.all(
			term.relatedServiceSlugs.map(async (serviceSlug) => {
				const service = await getDocument("services", serviceSlug)
				return service && !service.noindex
					? listedLink(service.title, `/service-offerings/${service.slug}`)
					: ""
			}),
		)
	)
		.filter(Boolean)
		.join("\n")
	const relatedGuides = (term.relatedGuides ?? [])
		.map((guide) => `${guide.lead} [${guide.title}](${guide.href}).`)
		.join("\n\n")
	const body = `${term.shortDefinition}${aka}

## Definition

${term.definition}

${relatedGuides}

## Santa Cruz County

${term.localContext}

## Homeowner tip

${term.homeownerTip}

${relatedServices ? `## Related services\n\n${relatedServices}` : ""}

${relatedTerms ? `## Related terms\n\n${relatedTerms}` : ""}
`
	return wrapPage(
		`${term.term}: ${topic === "plumbing" ? "Plumbing" : "Septic"} Glossary`,
		glossaryTermPath(topic, slug),
		body,
	)
}

/**
 * Markdown copy of a public HTML page. Returns null for unknown, excluded,
 * or noindex paths so `/path.md` 404s instead of inventing a page.
 */
export async function markdownForPathname(
	pathname: string,
): Promise<MarkdownPage | null> {
	const path = normalizeHtmlPath(pathname)
	if (!path) return null
	if (SITEMAP_EXCLUDED_PATHS.has(path)) return null
	if (
		crawlerDisallow.some((prefix) => path === prefix || path.startsWith(prefix))
	)
		return null

	if (path === "/") return markdownForHome()
	if (path === factsPagePath) return markdownForFacts()
	if (path === "/services") return markdownForServicesIndex()
	if (path === "/services/popular") {
		return rankedIndexMarkdown(
			"Most Popular Plumbing & Septic Services",
			path,
			"Services with the most unique page views from homeowners researching plumbing and septic work with Wade's.",
			"/services",
			"All services",
		)
	}
	if (path === "/services/trending") {
		return rankedIndexMarkdown(
			"Trending Plumbing & Septic Services",
			path,
			"Services gaining the most unique interest over the last week from Santa Cruz County homeowners.",
			"/services",
			"All services",
		)
	}
	if (path === "/expert-tips") return markdownForExpertTips()
	if (path === LEAKS_AND_LOGIC_PATH) return markdownForLeaksAndLogic()
	if (path === "/expert-tips/popular") {
		return rankedIndexMarkdown(
			"Most Popular Expert Tips",
			path,
			"Homeowner guides with the most unique readers from Wade's plumbing and septic library.",
			"/expert-tips",
			"All expert tips",
		)
	}
	if (path === "/expert-tips/trending") {
		return rankedIndexMarkdown(
			"Trending Expert Tips",
			path,
			"Guides homeowners are reading most right now, ranked by recent reader interest over the last week.",
			"/expert-tips",
			"All expert tips",
		)
	}
	if (path === COMPARE_HUB_PATH) return markdownForCompare()
	if (path === "/service-areas") return markdownForServiceAreas()
	if (path === "/glossary") return markdownForGlossaryIndex()
	if (path === "/glossary/plumbing") return markdownForGlossaryHub("plumbing")
	if (path === "/glossary/septic") return markdownForGlossaryHub("septic")

	const cityService = path.match(/^\/service-area\/([^/]+)\/([^/]+)$/)
	if (cityService?.[1] && cityService[2]) {
		return markdownForCityService(cityService[1], cityService[2])
	}

	const service = path.match(/^\/service-offerings\/([^/]+)$/)
	if (service?.[1]) return markdownForService(service[1])

	const serviceCategory = path.match(/^\/service-category\/([^/]+)$/)
	if (serviceCategory?.[1])
		return markdownForServiceCategory(serviceCategory[1])

	const category = path.match(/^\/category\/([^/]+)$/)
	if (category?.[1]) return markdownForPostCategory(category[1])

	const tag = path.match(/^\/tag\/([^/]+)$/)
	if (tag?.[1]) return markdownForTag(tag[1])

	const glossaryTerm = path.match(/^\/glossary\/(plumbing|septic)\/([^/]+)$/)
	if (
		glossaryTerm?.[1] &&
		glossaryTerm[2] &&
		(glossaryTerm[1] === "plumbing" || glossaryTerm[1] === "septic")
	) {
		return markdownForGlossaryTerm(glossaryTerm[1], glossaryTerm[2])
	}

	if (path.startsWith("/") && path !== "/") {
		return markdownForContentSlug(path.slice(1))
	}

	return null
}
