import {
	cityServicePages,
	cityServicePath,
	getCityLocation,
} from "@/lib/city-service-pages"
import { getAllRoutes } from "@/lib/content"
import { getAllGlossaryEntries, glossaryTermPath } from "@/lib/glossary"
import type { GlossaryTopic } from "@/lib/glossary/types"
import {
	LLMS_FULL_PATH,
	llmsBusinessSummary,
	llmsFullSectionListingLines,
	llmsLinkLine,
	markdownPageUrl,
	rememberLlmsListings,
	selectIndexableGuides,
	selectRecentGuides,
} from "@/lib/llms"
import { guideCategoryLabel, guideCategorySlugs } from "@/lib/guide-categories"
import { bestGuides, coreServiceSlugs, keyPages } from "@/lib/public-facts"
import { siteConfig } from "@/lib/site"

function glossaryTopicHeading(topic: GlossaryTopic) {
	switch (topic) {
		case "plumbing":
			return "Plumbing glossary"
		case "septic":
			return "Septic glossary"
		default: {
			const _exhaustive: never = topic
			return _exhaustive
		}
	}
}

export async function GET() {
	const { services, pages, posts } = await getAllRoutes()

	const serviceAreas = pages.filter((page) =>
		page.slug.startsWith("service-area/"),
	)

	const coreServices = coreServiceSlugs.flatMap((slug) => {
		const service = services.find((entry) => entry.slug === slug)
		return service ? [service] : []
	})
	const coreSlugs = new Set(coreServices.map((service) => service.slug))
	const remainingServices = services
		.filter((service) => !coreSlugs.has(service.slug))
		.slice()
		.sort((left, right) => left.title.localeCompare(right.title))

	// Best and Recent are featured. rememberLlmsListings keeps that first
	// listing and drops the same URL from Guides and Important pages.
	const listed = new Set<string>()

	const serviceLines = rememberLlmsListings(
		[...coreServices, ...remainingServices].map((service) =>
			llmsLinkLine(
				service.title,
				markdownPageUrl(`/service-offerings/${service.slug}`),
				service.description,
			),
		),
		listed,
	).join("\n")

	const allServicesLine = rememberLlmsListings(
		[llmsLinkLine("All Services", markdownPageUrl("/services"))],
		listed,
	).join("\n")

	const guideLines = rememberLlmsListings(
		bestGuides().map((guide) =>
			llmsLinkLine(guide.title, markdownPageUrl(guide.href)),
		),
		listed,
	).join("\n")

	const expertTipsLine = rememberLlmsListings(
		[llmsLinkLine("Expert Tips", markdownPageUrl("/expert-tips"))],
		listed,
	).join("\n")

	const leaksAndLogicLine = rememberLlmsListings(
		[
			llmsLinkLine(
				"Leaks & Logic",
				markdownPageUrl("/leaks-and-logic"),
				"Plumber Byron Wade's YouTube plumbing education videos, with matching written guides.",
			),
		],
		listed,
	).join("\n")

	const categoryLines = rememberLlmsListings(
		guideCategorySlugs.map((slug) =>
			llmsLinkLine(
				guideCategoryLabel(slug),
				markdownPageUrl(`/category/${slug}`),
			),
		),
		listed,
	).join("\n")

	const recentGuideLines = rememberLlmsListings(
		selectRecentGuides(posts).map((post) =>
			llmsLinkLine(
				post.title,
				markdownPageUrl(`/${post.slug}`),
				post.description,
			),
		),
		listed,
	).join("\n")

	const allGuideLines = rememberLlmsListings(
		selectIndexableGuides(posts).map((post) =>
			llmsLinkLine(
				post.title,
				markdownPageUrl(`/${post.slug}`),
				post.description,
			),
		),
		listed,
	).join("\n")

	const areaLines = rememberLlmsListings(
		serviceAreas.map((page) =>
			llmsLinkLine(
				page.title,
				markdownPageUrl(`/${page.slug}`),
				page.description,
			),
		),
		listed,
	).join("\n")

	const cityServiceLines = rememberLlmsListings(
		cityServicePages.map((page) => {
			const location = getCityLocation(page.citySlug)!
			return `- [${page.serviceTitle} in ${location.name}, CA](${markdownPageUrl(cityServicePath(page.citySlug, page.serviceSlug))})`
		}),
		listed,
	).join("\n")

	const keyPageLines = rememberLlmsListings(
		keyPages.map((page) =>
			llmsLinkLine(page.title, markdownPageUrl(page.href)),
		),
		listed,
	).join("\n")

	const glossaryEntries = await getAllGlossaryEntries()
	const plumbingGlossaryLines = rememberLlmsListings(
		glossaryEntries
			.filter((entry) => entry.topic === "plumbing")
			.map(({ topic, term }) =>
				llmsLinkLine(
					term.term,
					markdownPageUrl(glossaryTermPath(topic, term.slug)),
					term.shortDefinition,
				),
			),
		listed,
	).join("\n")
	const septicGlossaryLines = rememberLlmsListings(
		glossaryEntries
			.filter((entry) => entry.topic === "septic")
			.map(({ topic, term }) =>
				llmsLinkLine(
					term.term,
					markdownPageUrl(glossaryTermPath(topic, term.slug)),
					term.shortDefinition,
				),
			),
		listed,
	).join("\n")

	const body = `${llmsBusinessSummary()}
Full-text hub: ${siteConfig.url}${LLMS_FULL_PATH}

${llmsFullSectionListingLines().join("\n")}

## Services

${serviceLines}

${allServicesLine}

## Best guides

${guideLines}

${expertTipsLine}

${leaksAndLogicLine}

${categoryLines}

## Recent guides

${recentGuideLines}

## Guides

${allGuideLines}

## Service areas

${areaLines}

## Local service guides

${cityServiceLines}

## Important pages

${keyPageLines}

## ${glossaryTopicHeading("plumbing")}

${plumbingGlossaryLines}

## ${glossaryTopicHeading("septic")}

${septicGlossaryLines}
`

	return new Response(body, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600, s-maxage=86400",
		},
	})
}
