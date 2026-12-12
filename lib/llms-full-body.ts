import { cityServicePages, cityServicePath } from "@/lib/city-service-pages"
import { getAllRoutes } from "@/lib/content"
import { getAllGlossaryEntries, glossaryTermPath } from "@/lib/glossary"
import {
	LLMS_FULL_PATH,
	LLMS_TXT_PATH,
	type LlmsFullSectionId,
	llmsBusinessSummary,
	llmsFullAboutPathnames,
	llmsFullBlogGuideSection,
	llmsFullCategoryArchivePathnames,
	llmsFullCityServiceSection,
	llmsFullFromMarkdownTwin,
	llmsFullGlossaryTermSection,
	llmsFullHomeownerGuidePathnames,
	llmsFullHomeownerGuideSection,
	llmsFullPageSlugs,
	llmsFullSection,
	llmsFullSectionFiles,
	llmsFullSectionListingLines,
	llmsFullServiceSection,
	llmsFullTownGuideSection,
	llmsLinkLine,
	llmsTextResponse,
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

export type LlmsFullCorpus = {
	hub: string
	sections: Record<LlmsFullSectionId, string>
	union: string
	files: Array<{ path: string; body: string }>
}

async function sectionFromMarkdownTwin(pathname: string) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullFromMarkdownTwin(twin.body) : null
}

async function homeownerGuideSectionFromMarkdownTwin(pathname: string) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullHomeownerGuideSection(twin.body) : null
}

async function blogGuideSectionFromMarkdownTwin(pathname: string) {
	const twin = await markdownForPathname(pathname)
	return twin ? llmsFullBlogGuideSection(twin.body) : null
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

function sectionFileHeader(title: string) {
	return `# ${siteConfig.name}: ${title}

Index: ${siteConfig.url}${LLMS_TXT_PATH}
Hub: ${siteConfig.url}${LLMS_FULL_PATH}
`
}

function wrapSectionFile(title: string, body: string) {
	return `${sectionFileHeader(title)}
${body}
`
}

export async function buildLlmsFullHub() {
	return `${llmsBusinessSummary()}
Index: ${siteConfig.url}${LLMS_TXT_PATH}

# Full-text files

Page bodies live in these files. Each file stays under 1.6 MB, with room for new posts.

${llmsFullSectionListingLines().join("\n")}

# ${factsPageTitle}

Source: ${siteConfig.url}${factsPagePath}

${factsPlainText()}
`
}

async function buildAboutSection() {
	const { pages } = await getAllRoutes()
	const pageSections = llmsFullPageSlugs.flatMap((slug) => {
		const page = pages.find((entry) => entry.slug === slug)
		return page ? [llmsFullSection(page, `${siteConfig.url}/${slug}`)] : []
	})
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
	return wrapSectionFile(
		"About, policies, and key pages",
		`# About and policies

${aboutSections.join("\n\n")}

${categoryArchiveSections.join("\n\n")}

# Key pages

${pageSections.join("\n\n")}`,
	)
}

async function buildGlossarySection() {
	const glossarySection = await sectionFromMarkdownTwin("/glossary")
	const glossaryEntries = await getAllGlossaryEntries()
	const glossaryTermSections = presentSections(
		await Promise.all(
			glossaryEntries.map(({ topic, term }) =>
				glossaryTermSectionFromMarkdownTwin(glossaryTermPath(topic, term.slug)),
			),
		),
	)
	return wrapSectionFile(
		"Glossary",
		`# Glossary

${glossarySection ?? ""}

${glossaryTermSections.join("\n\n")}`,
	)
}

async function buildBlogSection() {
	const { posts } = await getAllRoutes()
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
				blogGuideSectionFromMarkdownTwin(`/${guide.slug}`),
			),
		),
	)
	return wrapSectionFile(
		"Expert Tips",
		`# Recent guides

${recentGuideSections.join("\n\n")}

# Guides

${remainingGuideSections.join("\n\n")}`,
	)
}

async function buildTownsSection() {
	const { pages } = await getAllRoutes()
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
	return wrapSectionFile(
		"Town guides",
		`# Service areas

${areaLines}

# Town guides

${townGuideSections.join("\n\n")}`,
	)
}

async function buildGuidesSection() {
	const homeownerGuideSections = presentSections(
		await Promise.all(
			llmsFullHomeownerGuidePathnames.map((pathname) =>
				homeownerGuideSectionFromMarkdownTwin(pathname),
			),
		),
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
	return wrapSectionFile(
		"Homeowner and local service guides",
		`# Compare and maintenance

${homeownerGuideSections.join("\n\n")}

# Local service guides

${cityServiceSections.join("\n\n")}`,
	)
}

async function buildServicesSection() {
	const { services } = await getAllRoutes()
	const serviceSections = services.map((service) =>
		llmsFullServiceSection(
			service,
			`${siteConfig.url}/service-offerings/${service.slug}`,
		),
	)
	return wrapSectionFile(
		"Services",
		`# Services

${serviceSections.join("\n\n")}`,
	)
}

function sectionForId(
	id: LlmsFullSectionId,
	sections: Record<LlmsFullSectionId, string>,
) {
	switch (id) {
		case "about":
			return sections.about
		case "blog":
			return sections.blog
		case "glossary":
			return sections.glossary
		case "guides":
			return sections.guides
		case "services":
			return sections.services
		case "towns":
			return sections.towns
		default: {
			const _exhaustive: never = id
			return _exhaustive
		}
	}
}

export async function buildLlmsFullCorpus(): Promise<LlmsFullCorpus> {
	const [hub, about, glossary, blog, towns, guides, services] =
		await Promise.all([
			buildLlmsFullHub(),
			buildAboutSection(),
			buildGlossarySection(),
			buildBlogSection(),
			buildTownsSection(),
			buildGuidesSection(),
			buildServicesSection(),
		])
	const sections: Record<LlmsFullSectionId, string> = {
		about,
		glossary,
		blog,
		towns,
		guides,
		services,
	}
	const union = llmsFullSectionFiles
		.map((file) => sectionForId(file.id, sections))
		.join("\n")
	return {
		hub,
		sections,
		union,
		files: [
			{ path: LLMS_FULL_PATH, body: hub },
			...llmsFullSectionFiles.map((file) => ({
				path: file.path,
				body: sectionForId(file.id, sections),
			})),
		],
	}
}

export async function buildLlmsFullSection(id: LlmsFullSectionId) {
	switch (id) {
		case "about":
			return buildAboutSection()
		case "blog":
			return buildBlogSection()
		case "glossary":
			return buildGlossarySection()
		case "guides":
			return buildGuidesSection()
		case "services":
			return buildServicesSection()
		case "towns":
			return buildTownsSection()
		default: {
			const _exhaustive: never = id
			return _exhaustive
		}
	}
}

export async function llmsFullHubResponse() {
	return llmsTextResponse(await buildLlmsFullHub())
}

export async function llmsFullSectionResponse(id: LlmsFullSectionId) {
	return llmsTextResponse(await buildLlmsFullSection(id))
}
