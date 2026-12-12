import { cityServicePages, cityServicePath } from "@/lib/city-service-pages"
import { getAllRoutes } from "@/lib/content"
import { getAllGlossaryEntries, glossaryTermPath } from "@/lib/glossary"
import {
	llmsBusinessSummary,
	llmsFullAboutPathnames,
	llmsFullCategoryArchivePathnames,
	llmsFullCityServiceSection,
	llmsFullFromMarkdownTwin,
	llmsFullGlossaryTermSection,
	llmsFullHomeownerGuidePathnames,
	llmsFullBlogGuideSection,
	llmsFullHomeownerGuideSection,
	llmsFullPageSlugs,
	llmsFullSection,
	llmsFullServiceSection,
	llmsFullTownGuideSection,
	llmsLinkLine,
	markdownPageUrl,
	rememberLlmsListings,
	selectIndexableGuides,
	selectRecentGuides,
} from "@/lib/llms"
import { markdownForPathname } from "@/lib/markdown-page"
import {
	factsPagePath,
	factsPageTitle,
	factsPlainText,
} from "@/lib/public-facts"
import { serviceAreaLocations } from "@/lib/service-areas"
import { siteConfig } from "@/lib/site"

async function sectionFromMarkdownTwin(pathname: string) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullFromMarkdownTwin(twin.body) : null
}

async function homeownerGuideSectionFromMarkdownTwin(pathname: string) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullHomeownerGuideSection(twin.body) : null
}

async function blogGuideSectionFromMarkdownTwin(
	pathname: string,
	options?: { dropFaqs?: boolean },
) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullBlogGuideSection(twin.body, options) : null
}

async function glossaryTermSectionFromMarkdownTwin(pathname: string) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullGlossaryTermSection(twin.body) : null
}

async function cityServiceSectionFromMarkdownTwin(pathname: string) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullCityServiceSection(twin.body) : null
}

function presentSections(sections: Array<string | null>) {
	return sections.filter((section): section is string => Boolean(section))
}

/** Full-text companion to /llms.txt for AI assistants that read one file. */
export async function GET() {
	const { services, pages, posts } = await getAllRoutes()

	const pageSections = llmsFullPageSlugs.flatMap((slug) => {
		const page = pages.find((entry) => entry.slug === slug)
		return page ? [llmsFullSection(page, `${siteConfig.url}/${slug}`)] : []
	})

	const serviceSections = services.map((service) =>
		llmsFullServiceSection(
			service,
			`${siteConfig.url}/service-offerings/${service.slug}`,
		),
	)

	const listed = new Set<string>()
	const pagesByHref = new Map(pages.map((page) => [`/${page.slug}`, page]))
	const townHubPages = serviceAreaLocations.flatMap((location) => {
		const page = pagesByHref.get(location.href)
		return page ? [page] : []
	})
	const areaLines = rememberLlmsListings(
		townHubPages.map((page) =>
			llmsLinkLine(
				page.title,
				markdownPageUrl(`/${page.slug}`),
				page.description,
			),
		),
		listed,
	).join("\n")
	const townGuideSections = townHubPages.map((page) =>
		llmsFullTownGuideSection(page, `${siteConfig.url}/${page.slug}`),
	)

	const cityServiceSections = presentSections(
		await Promise.all(
			cityServicePages.map((page) =>
				cityServiceSectionFromMarkdownTwin(
					cityServicePath(page.citySlug, page.serviceSlug),
				),
			),
		),
	)

	const aboutSections = presentSections(
		await Promise.all(
			llmsFullAboutPathnames.map((pathname) =>
				pathname === "/septic-solutions"
					? homeownerGuideSectionFromMarkdownTwin(pathname)
					: sectionFromMarkdownTwin(pathname),
			),
		),
	)
	const categoryArchiveSections = presentSections(
		await Promise.all(
			llmsFullCategoryArchivePathnames.map((pathname) =>
				sectionFromMarkdownTwin(pathname),
			),
		),
	)
	const homeownerGuideSections = presentSections(
		await Promise.all(
			llmsFullHomeownerGuidePathnames.map((pathname) =>
				homeownerGuideSectionFromMarkdownTwin(pathname),
			),
		),
	)

	const glossarySection = await sectionFromMarkdownTwin("/glossary")
	const glossaryEntries = await getAllGlossaryEntries()
	const glossaryTermSections = presentSections(
		await Promise.all(
			glossaryEntries.map(({ topic, term }) =>
				glossaryTermSectionFromMarkdownTwin(glossaryTermPath(topic, term.slug)),
			),
		),
	)

	const recentGuides = selectRecentGuides(posts)
	const recentSlugs = new Set(recentGuides.map((guide) => guide.slug))
	const remainingGuides = selectIndexableGuides(posts).filter(
		(guide) => !recentSlugs.has(guide.slug),
	)

	const recentGuideSections = presentSections(
		await Promise.all(
			recentGuides.map((guide) =>
				blogGuideSectionFromMarkdownTwin(`/${guide.slug}`),
			),
		),
	)
	const remainingGuideSections = presentSections(
		await Promise.all(
			remainingGuides.map((guide) =>
				blogGuideSectionFromMarkdownTwin(`/${guide.slug}`, {
					dropFaqs: true,
				}),
			),
		),
	)

	const body = `${llmsBusinessSummary()}
Index: ${siteConfig.url}/llms.txt

# ${factsPageTitle}

Source: ${siteConfig.url}${factsPagePath}

${factsPlainText()}

# About and policies

${aboutSections.join("\n\n")}

${categoryArchiveSections.join("\n\n")}

# Glossary

${glossarySection ?? ""}

${glossaryTermSections.join("\n\n")}

# Recent guides

${recentGuideSections.join("\n\n")}

# Guides

${remainingGuideSections.join("\n\n")}

# Service areas

${areaLines}

# Town guides

${townGuideSections.join("\n\n")}

# Compare and maintenance

${homeownerGuideSections.join("\n\n")}

# Local service guides

${cityServiceSections.join("\n\n")}

# Key pages

${pageSections.join("\n\n")}

# Services

${serviceSections.join("\n\n")}
`

	return new Response(body, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600, s-maxage=86400",
		},
	})
}
