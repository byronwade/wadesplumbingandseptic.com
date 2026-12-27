import type { PageMetadata } from "@/lib/page-metadata"

import type { ContentDocument } from "@/lib/content"
import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicChannel,
} from "@/lib/leaks-and-logic"
import {
	youtubeEmbedUrl,
	youtubeThumbnailUrl,
	youtubeWatchUrl,
	type PostVideo,
} from "@/lib/video"
import { gbpAlternateName, gbpServiceType } from "@/lib/gbp-services"
import { markdownPathname } from "@/lib/llms"
import { buildOgImagePath, defaultOgEyebrow } from "@/lib/og"
import {
	factsPageDescription,
	factsPagePath,
	factsPageTitle,
	publicFactRows,
} from "@/lib/public-facts"
import {
	countyPlaceSameAs,
	knowsAboutJsonLd,
	serviceOfferingSameAs,
	townPlaceSameAs,
} from "@/lib/entity-links"
import {
	countywideAreaName,
	serviceAreaLocations,
	type ServiceAreaCounty,
	type ServiceAreaLocation,
} from "@/lib/service-areas"
import {
	orderedListedServices,
	type ListedService,
} from "@/lib/service-listings"
import { COMPARE_HUB_PATH, compareHub } from "@/lib/compare-guides"
import { siteConfig } from "@/lib/site"

/** Google often truncates meta descriptions near this length. */
export const META_DESCRIPTION_MAX = 155
/** Social previews (and opengraph.xyz) prefer ~125 characters. */
export const OG_DESCRIPTION_MAX = 125
/** Google cuts most result titles off around this length. */
export const TITLE_MAX = 60
/** Must match the root layout's title template. */
export const TITLE_SUFFIX = ` | ${siteConfig.name}`

/**
 * The document title for a page. The layout template appends the brand, but
 * when that would push the title past what Google shows (or the title already
 * names the business) the page title stands alone, so the words people search
 * for are not the part that gets cut off.
 */
export function documentTitle(title: string): PageMetadata["title"] {
	if (title.includes(siteConfig.name)) return { absolute: title }
	if (title.length + TITLE_SUFFIX.length > TITLE_MAX) return { absolute: title }
	return title
}

/** Stable schema.org node IDs: every page references the same business entity. */
export const businessId = `${siteConfig.url}/#business`
export const websiteId = `${siteConfig.url}/#website`
export const offerCatalogId = `${siteConfig.url}/#offer-catalog`
export const santaCruzCountyId = `${siteConfig.url}/#santa-cruz-county`

/**
 * SpeakableSpecification cssSelector values. These classes are on the page
 * h1 (ContentHero) and the Quick-answer / fact block (AnswerFirst and the
 * hero dek). Google and voice assistants use them to extract a short answer.
 */
export const SPEAKABLE_CSS_SELECTORS = [
	"h1.speakable-headline",
	".speakable-summary",
] as const

export function speakableSpecificationJsonLd() {
	return {
		"@type": "SpeakableSpecification",
		cssSelector: [...SPEAKABLE_CSS_SELECTORS],
	}
}

/** Byron Wade as founder. YouTube lives here, not on LocalBusiness sameAs. */
export const founderPersonId = `${siteConfig.url}/#byron-wade`
/** One CSLB organization node. License credentials point here instead of repeating it. */
export const cslbOrganizationId = "https://www.cslb.ca.gov/#organization"

export function cslbOrganizationJsonLd() {
	return {
		"@type": "GovernmentOrganization",
		"@id": cslbOrganizationId,
		name: "Contractors State License Board",
		url: "https://www.cslb.ca.gov",
	} as const
}

/**
 * Santa Cruz County is served countywide. Santa Clara and Monterey coverage
 * is selected communities only, so those counties are never named as a
 * whole served AdministrativeArea.
 */
const santaCruzCountyJsonLd = {
	"@type": "AdministrativeArea",
	"@id": santaCruzCountyId,
	name: countywideAreaName("Santa Cruz County"),
	sameAs: countyPlaceSameAs(),
} as const

/** Countywide AdministrativeArea names that must never appear in areaServed. */
export const forbiddenCountywideAreaNames = [
	countywideAreaName("Santa Clara County"),
	countywideAreaName("Monterey County"),
] as const

export function absoluteUrl(pathname: string) {
	if (pathname.startsWith("http")) return pathname
	return `${siteConfig.url}${pathname.startsWith("/") ? pathname : `/${pathname}`}`
}

/**
 * Trim copy for meta/OG slots. Prefers a complete sentence, then a word
 * boundary. An ellipsis is only added when a single token exceeds `max`.
 */
export function clampDescription(text: string, max: number): string {
	const normalized = text.replace(/\s+/g, " ").trim()
	if (normalized.length <= max) return normalized

	const slice = normalized.slice(0, max)
	const sentenceEnd = Math.max(
		slice.lastIndexOf(". "),
		slice.lastIndexOf("! "),
		slice.lastIndexOf("? "),
	)
	if (sentenceEnd >= Math.min(48, Math.floor(max * 0.45))) {
		return slice.slice(0, sentenceEnd + 1).trim()
	}

	const boundary = Math.max(
		slice.lastIndexOf(" "),
		slice.lastIndexOf(","),
		slice.lastIndexOf(";"),
	)
	if (boundary > 0) {
		return slice.slice(0, boundary).replace(/[.,;:\s]+$/u, "")
	}

	return `${normalized.slice(0, Math.max(1, max - 1)).replace(/[.,;:\s]+$/u, "")}…`
}

export function buildPageMetadata({
	title,
	description,
	pathname,
	image,
	eyebrow,
	type = "website",
	noindex = false,
}: {
	title: string
	description: string
	pathname: string
	image?: string
	/** Short label above the title on the generated OG card. */
	eyebrow?: string
	type?: "website" | "article"
	noindex?: boolean
}): PageMetadata {
	const url = absoluteUrl(pathname)
	const metaDescription = clampDescription(description, META_DESCRIPTION_MAX)
	const socialDescription = clampDescription(description, OG_DESCRIPTION_MAX)
	const ogImage = buildOgImagePath({
		title,
		eyebrow: eyebrow ?? defaultOgEyebrow(type),
		image: image ?? "/images/work/precision-valve-installation.webp",
	})
	const ogAlt = `${title}. Call ${siteConfig.phone} for service.`

	return {
		title: documentTitle(title),
		description: metaDescription,
		alternates: {
			canonical: pathname,
			...(noindex
				? {}
				: { types: { "text/markdown": markdownPathname(pathname) } }),
		},
		openGraph: {
			title,
			description: socialDescription,
			url,
			type,
			siteName: siteConfig.name,
			locale: "en_US",
			images: [
				{
					url: ogImage,
					width: 1200,
					height: 630,
					alt: ogAlt,
				},
			],
		},
		twitter: {
			card: "summary_large_image",
			title,
			description: socialDescription,
			images: [ogImage],
		},
		robots: noindex ? { index: false, follow: false } : undefined,
	}
}

export function websiteJsonLd() {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		"@id": websiteId,
		name: siteConfig.name,
		url: siteConfig.url,
		description: siteConfig.description,
		publisher: { "@id": businessId },
		inLanguage: "en-US",
	}
}

export function openingHoursJsonLd() {
	return {
		"@type": "OpeningHoursSpecification",
		dayOfWeek: [...siteConfig.openingHours.days],
		opens: siteConfig.openingHours.opens,
		closes: siteConfig.openingHours.closes,
	}
}

/**
 * Schema.org contactPoint belongs on Organization (LocalBusiness / Plumber),
 * not ContactPage. No @id, so it does not clash with the business node.
 */
export function contactPointJsonLd() {
	return {
		"@type": "ContactPoint",
		telephone: siteConfig.phoneE164,
		email: siteConfig.email,
		contactType: "customer service",
		hoursAvailable: openingHoursJsonLd(),
	}
}

export function listedServiceEntry(service: ListedService) {
	const serviceType = gbpServiceType(service.slug, service.title)
	const alternateName = gbpAlternateName(service.slug, service.title)
	return {
		"@type": "Service",
		name: service.title,
		...(alternateName ? { alternateName } : {}),
		serviceType,
		description: service.description,
		url: absoluteUrl(`/service-offerings/${service.slug}`),
		provider: { "@id": businessId },
	}
}

/** OfferCatalog listings: name and URL only. Descriptions live on ItemList and Service pages. */
export function listedServiceCatalogEntry(service: ListedService) {
	const serviceType = gbpServiceType(service.slug, service.title)
	const alternateName = gbpAlternateName(service.slug, service.title)
	return {
		"@type": "Service",
		name: service.title,
		...(alternateName ? { alternateName } : {}),
		serviceType,
		url: absoluteUrl(`/service-offerings/${service.slug}`),
	}
}

/**
 * Homepage catalog of live service pages. Nested Service nodes stay listings
 * (no #service @id) so they do not duplicate the bookable Service page graph
 * or repeat the full areaServed list. Cap is Google-practical, not a catalog
 * of only the eight core slugs. Limit tracks live service markdown files.
 */
export const LISTED_SERVICE_CATALOG_LIMIT = 50

export function listedServicesJsonLd(services: ListedService[]) {
	const items = orderedListedServices(services).slice(
		0,
		LISTED_SERVICE_CATALOG_LIMIT,
	)
	return {
		"@context": "https://schema.org",
		"@type": "ItemList",
		"@id": `${siteConfig.url}/#services`,
		name: "Plumbing and septic services",
		description: siteConfig.description,
		numberOfItems: items.length,
		itemListElement: items.map((service, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: service.title,
			url: absoluteUrl(`/service-offerings/${service.slug}`),
			item: listedServiceEntry(service),
		})),
	}
}

/**
 * Canonical OfferCatalog node. /services emits this once. Other pages
 * point at it with `{ "@id": offerCatalogId }` so the graph stays
 * connected without repeating 48 service listings on every HTML document.
 */
export function offerCatalogJsonLd(
	services: ListedService[] = orderedListedServices(),
) {
	const catalogItems = orderedListedServices(services).slice(
		0,
		LISTED_SERVICE_CATALOG_LIMIT,
	)
	return {
		"@context": "https://schema.org",
		"@type": "OfferCatalog",
		"@id": offerCatalogId,
		name: "Plumbing and septic services",
		itemListElement: catalogItems.map((service) => ({
			"@type": "Offer",
			itemOffered: listedServiceCatalogEntry(service),
		})),
	}
}

export type LocalBusinessOfferCatalog = "full" | "ref" | "none"
export type LocalBusinessAreaServed = "full" | "ref"

function offerCatalogNode(services: ListedService[]) {
	const catalog = offerCatalogJsonLd(services)
	return {
		"@type": catalog["@type"],
		"@id": catalog["@id"],
		name: catalog.name,
		itemListElement: catalog.itemListElement,
	}
}

function areaServedNode(mode: LocalBusinessAreaServed) {
	switch (mode) {
		case "full":
			return [
				santaCruzCountyJsonLd,
				...serviceAreaLocations.map(serviceAreaPlaceJsonLd),
			]
		case "ref":
			return serviceAreaRefsJsonLd()
		default: {
			const exhaustive: never = mode
			return exhaustive
		}
	}
}

/** NAP + hours on every HTML shell. Catalog and town Places are @id pointers. */
export function sitewideJsonLd() {
	return [
		websiteJsonLd(),
		localBusinessJsonLd(undefined, {
			offerCatalog: "ref",
			areaServed: "ref",
		}),
		cslbOrganizationJsonLd(),
	]
}

export function localBusinessJsonLd(
	services?: ListedService[],
	options: {
		offerCatalog?: LocalBusinessOfferCatalog
		areaServed?: LocalBusinessAreaServed
	} = {},
) {
	const offerCatalog = options.offerCatalog ?? "full"
	const areaServed = options.areaServed ?? "full"
	const catalogServices =
		offerCatalog === "full" ? (services ?? orderedListedServices()) : []

	return {
		"@context": "https://schema.org",
		"@type": ["Plumber", "LocalBusiness", "HomeAndConstructionBusiness"],
		"@id": businessId,
		name: siteConfig.name,
		url: siteConfig.url,
		telephone: siteConfig.phoneE164,
		email: siteConfig.email,
		logo: absoluteUrl("/images/brand/wades-mark.webp"),
		image: absoluteUrl("/images/locations/santa-cruz-redwoods.webp"),
		description: siteConfig.description,
		address: {
			"@type": "PostalAddress",
			streetAddress: siteConfig.address.street,
			addressLocality: siteConfig.address.city,
			addressRegion: siteConfig.address.region,
			postalCode: siteConfig.address.postalCode,
			addressCountry: "US",
		},
		geo: {
			"@type": "GeoCoordinates",
			latitude: siteConfig.geo.latitude,
			longitude: siteConfig.geo.longitude,
		},
		hasMap: siteConfig.googleBusinessUrl,
		identifier: {
			"@type": "PropertyValue",
			name: "CA CSLB License",
			value: siteConfig.licenseNumber,
		},
		hasCredential: siteConfig.licenseClassifications.map((license) => ({
			"@type": "EducationalOccupationalCredential",
			credentialCategory: "license",
			name: `California ${license.code} ${license.name} contractor license`,
			identifier: siteConfig.licenseNumber,
			recognizedBy: { "@id": cslbOrganizationId },
		})),
		founder: { "@id": founderPersonId },
		// Layout emits `{ "@id" }` pointers. Homepage stays under the JSON-LD
		// budget. /service-areas and town hubs expand the Place nodes.
		areaServed: areaServedNode(areaServed),
		openingHours: "Mo-Fr 09:00-17:00",
		openingHoursSpecification: [openingHoursJsonLd()],
		contactPoint: contactPointJsonLd(),
		sameAs: [
			siteConfig.googleBusinessUrl,
			siteConfig.social.facebook,
			siteConfig.social.instagram,
		],
		// Compact Thing + Wikidata sameAs. Wikipedia URLs live on town Place
		// nodes so the homepage stays under the 15 KB JSON-LD budget.
		knowsAbout: knowsAboutJsonLd(),
		...offerCatalogProperty(offerCatalog, catalogServices),
	}
}

function offerCatalogProperty(
	mode: LocalBusinessOfferCatalog,
	services: ListedService[],
) {
	switch (mode) {
		case "full":
			return { hasOfferCatalog: offerCatalogNode(services) }
		case "ref":
			return { hasOfferCatalog: { "@id": offerCatalogId } }
		case "none":
			return {}
		default: {
			const exhaustive: never = mode
			return exhaustive
		}
	}
}

export function articleJsonLd(document: ContentDocument) {
	const url = absoluteUrl(`/${document.slug}`)
	const published = document.date
	const modified = document.updated ?? document.date
	return {
		"@context": "https://schema.org",
		"@type": ["BlogPosting", "Article"],
		"@id": `${url}#article`,
		headline: document.title,
		description: document.description,
		url,
		image: {
			"@type": "ImageObject",
			url: absoluteUrl(
				document.image ?? "/images/work/precision-valve-installation.webp",
			),
		},
		...(published ? { datePublished: published } : {}),
		...(modified ? { dateModified: modified } : {}),
		author: { "@id": businessId },
		publisher: { "@id": businessId },
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": url,
		},
		isPartOf: {
			"@id": websiteId,
		},
		about: {
			"@id": businessId,
		},
		speakable: speakableSpecificationJsonLd(),
		inLanguage: "en-US",
		...(document.video ? { video: { "@id": `${url}#video` } } : {}),
	}
}

function videoCreatorSameAs(video: PostVideo) {
	const urls = [video.channelUrl]
	if (video.channelName === leaksAndLogicChannel.name) {
		urls.unshift(leaksAndLogicChannel.url)
	}
	return [...new Set(urls)]
}

/**
 * Byron Wade as founder. sameAs is the Leaks & Logic YouTube channel, not
 * Wade's business profiles (those stay on LocalBusiness).
 */
export function founderPersonJsonLd() {
	const organization = { "@id": businessId }
	return {
		"@context": "https://schema.org",
		"@type": "Person",
		"@id": founderPersonId,
		name: leaksAndLogicChannel.creator,
		jobTitle: "Founder",
		worksFor: organization,
		affiliation: organization,
		url: absoluteUrl(LEAKS_AND_LOGIC_PATH),
		sameAs: [leaksAndLogicChannel.url, leaksAndLogicChannel.handleUrl],
	}
}

/** VideoObject for an Expert Tips YouTube walkthrough. Shares /#business. */
export function videoObjectJsonLd(
	document: Pick<ContentDocument, "slug">,
	video: PostVideo,
) {
	const url = absoluteUrl(`/${document.slug}`)
	return {
		"@context": "https://schema.org",
		"@type": "VideoObject",
		"@id": `${url}#video`,
		name: video.name,
		description: video.description,
		thumbnailUrl: [youtubeThumbnailUrl(video.id)],
		uploadDate: video.uploadDate,
		duration: video.duration,
		embedUrl: youtubeEmbedUrl(video.id),
		contentUrl: youtubeWatchUrl(video.id),
		creator: {
			"@type": "Person",
			"@id": founderPersonId,
			name: video.creator,
			jobTitle: "Founder",
			worksFor: { "@id": businessId },
			sameAs: videoCreatorSameAs(video),
		},
		publisher: { "@id": businessId },
		isPartOf: { "@id": `${url}#article` },
		inLanguage: "en-US",
		hasPart: video.clips.map((clip) => ({
			"@type": "Clip",
			name: clip.name,
			startOffset: clip.startOffset,
			endOffset: clip.endOffset,
			url: youtubeWatchUrl(video.id, clip.startOffset),
		})),
	}
}

/** Visible trail and BreadcrumbList must share this list (heroTitle when set). */
export function contentPageBreadcrumbs(
	document: Pick<ContentDocument, "slug" | "title" | "heroTitle">,
	options?: { isPost?: boolean },
) {
	const isPost = Boolean(options?.isPost)
	const isServiceArea = document.slug.startsWith("service-area/")
	const isCompareGuide = document.slug.startsWith("compare/")
	const isFaq = document.slug === "faq"
	const currentName = document.heroTitle?.trim() || document.title
	return [
		{ name: "Home", path: "/" },
		...(isPost ? [{ name: "Expert Tips", path: "/expert-tips" }] : []),
		...(isServiceArea
			? [{ name: "Service Areas", path: "/service-areas" }]
			: []),
		...(isCompareGuide
			? [{ name: compareHub.breadcrumbLabel, path: COMPARE_HUB_PATH }]
			: []),
		...(isFaq ? [{ name: "About Us", path: "/about-us" }] : []),
		{ name: currentName, path: `/${document.slug}` },
	]
}

export function servicePageBreadcrumbs(
	service: Pick<ContentDocument, "slug" | "title" | "heroTitle">,
) {
	const currentName = service.heroTitle?.trim() || service.title
	return [
		{ name: "Home", path: "/" },
		{ name: "Services", path: "/services" },
		{
			name: currentName,
			path: `/service-offerings/${service.slug}`,
		},
	]
}

export type RankedArchiveFamily = "tips" | "services"
export type RankedArchiveSort = "popular" | "trending"

/**
 * Live unique-view ranking views. They stay as human browsing aids, like
 * tag archives: noindex, followable, and omitted from sitemap.xml.
 */
export const RANKED_ARCHIVE_PATHNAMES = [
	"/expert-tips/popular",
	"/expert-tips/trending",
	"/services/popular",
	"/services/trending",
] as const

export function rankedArchiveMetadata({
	title,
	description,
	pathname,
	image,
}: {
	title: string
	description: string
	pathname: (typeof RANKED_ARCHIVE_PATHNAMES)[number]
	image: string
}): PageMetadata {
	return {
		...buildPageMetadata({
			title,
			description,
			pathname,
			image,
			noindex: true,
		}),
		robots: { index: false, follow: true },
	}
}

function rankedArchiveParent(family: RankedArchiveFamily) {
	switch (family) {
		case "tips":
			return { name: "Expert Tips", path: "/expert-tips" }
		case "services":
			return { name: "Services", path: "/services" }
		default: {
			const exhaustive: never = family
			return exhaustive
		}
	}
}

/** Visible H1 and BreadcrumbList last crumb for ranked archive pages. */
export function rankedArchiveTitle(
	family: RankedArchiveFamily,
	archive: RankedArchiveSort,
) {
	switch (family) {
		case "tips":
			switch (archive) {
				case "popular":
					return "Most Popular Guides"
				case "trending":
					return "Trending Guides"
				default: {
					const exhaustive: never = archive
					return exhaustive
				}
			}
		case "services":
			switch (archive) {
				case "popular":
					return "Most Popular Services"
				case "trending":
					return "Trending Services"
				default: {
					const exhaustive: never = archive
					return exhaustive
				}
			}
		default: {
			const exhaustive: never = family
			return exhaustive
		}
	}
}

export function rankedArchiveBreadcrumbs(
	family: RankedArchiveFamily,
	archive: RankedArchiveSort,
) {
	const parent = rankedArchiveParent(family)
	return [
		{ name: "Home", path: "/" },
		parent,
		{
			name: rankedArchiveTitle(family, archive),
			path: `${parent.path}/${archive}`,
		},
	]
}

export function webPageJsonLd(document: ContentDocument) {
	const url = absoluteUrl(`/${document.slug}`)
	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		"@id": `${url}#webpage`,
		name: document.title,
		description: document.description,
		url,
		isPartOf: {
			"@id": websiteId,
		},
		about: {
			"@id": businessId,
		},
		publisher: { "@id": businessId },
		speakable: speakableSpecificationJsonLd(),
		...(document.image
			? {
					primaryImageOfPage: {
						"@type": "ImageObject",
						url: absoluteUrl(document.image),
					},
				}
			: {}),
	}
}

/**
 * /about-us graph: AboutPage plus pointers to the canonical LocalBusiness
 * and founder Person. Full Person and Plumber nodes are emitted alongside.
 */
export function aboutPageJsonLd(document: ContentDocument) {
	const url = absoluteUrl(`/${document.slug}`)
	return {
		"@context": "https://schema.org",
		"@type": "AboutPage",
		"@id": `${url}#webpage`,
		name: document.title,
		description: document.description,
		url,
		isPartOf: {
			"@id": websiteId,
		},
		about: {
			"@id": businessId,
		},
		mainEntity: {
			"@id": businessId,
		},
		publisher: { "@id": businessId },
		mentions: {
			"@id": founderPersonId,
		},
		speakable: speakableSpecificationJsonLd(),
	}
}

/**
 * /contact graph: ContactPage plus a pointer to the canonical LocalBusiness.
 * Schema.org defines contactPoint on Organization, Person, and
 * HealthInsurancePlan, not ContactPage. The ContactPoint lives on the
 * sitewide Plumber node (telephone, email, weekday hours). This page only
 * points at that node.
 */
export function contactPageJsonLd(document: ContentDocument) {
	const url = absoluteUrl(`/${document.slug}`)
	return {
		"@context": "https://schema.org",
		"@type": "ContactPage",
		"@id": `${url}#webpage`,
		name: document.title,
		description: document.description,
		url,
		isPartOf: {
			"@id": websiteId,
		},
		about: {
			"@id": businessId,
		},
		mainEntity: {
			"@id": businessId,
		},
	}
}

/** Quotable company facts as DefinedTerm rows, used on /facts. */
export function companyFactsJsonLd() {
	const url = absoluteUrl(factsPagePath)
	return {
		"@context": "https://schema.org",
		"@type": "DefinedTermSet",
		"@id": `${url}#facts`,
		name: factsPageTitle,
		description: factsPageDescription,
		url,
		about: { "@id": businessId },
		hasDefinedTerm: publicFactRows().map((row) => ({
			"@type": "DefinedTerm",
			name: row.term,
			description: row.detail,
		})),
	}
}

/**
 * Hub page node for an archive (services, expert tips): names the page and
 * lists every item it links to, so crawlers see the full set without running
 * the client-side filters.
 */
export function collectionPageJsonLd({
	name,
	description,
	pathname,
	items,
	creator,
}: {
	name: string
	description: string
	pathname: string
	items: Array<{
		name: string
		path: string
		item?: {
			"@id": string
			url?: string
			name?: string
			video?: { "@id": string }
		}
	}>
	creator?: { "@id": string }
}) {
	const url = absoluteUrl(pathname)
	return {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		"@id": `${url}#collection`,
		name,
		description,
		url,
		isPartOf: { "@id": websiteId },
		about: { "@id": businessId },
		publisher: { "@id": businessId },
		speakable: speakableSpecificationJsonLd(),
		...(creator ? { creator } : {}),
		inLanguage: "en-US",
		mainEntity: {
			"@type": "ItemList",
			numberOfItems: items.length,
			itemListElement: items.map((entry, index) => ({
				"@type": "ListItem",
				position: index + 1,
				name: entry.name,
				url: absoluteUrl(entry.path),
				...(entry.item ? { item: entry.item } : {}),
			})),
		},
	}
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	}
}

export function faqPageJsonLd(
	faqs: Array<{ question: string; answer: string }>,
) {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: faqs.map((faq) => ({
			"@type": "Question",
			name: faq.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: faq.answer,
			},
		})),
	}
}

/**
 * Service page node: what the service is, where it is offered and how to book
 * it, all from siteConfig. No offers or prices (flat rate, quoted on site).
 */
export function serviceJsonLd(
	service: ContentDocument,
	options?: { pathname?: string; serviceType?: string },
) {
	const url = absoluteUrl(
		options?.pathname ?? `/service-offerings/${service.slug}`,
	)
	const hours = openingHoursJsonLd()
	const serviceType =
		options?.serviceType ?? gbpServiceType(service.slug, service.title)
	const alternateName = gbpAlternateName(service.slug, service.title)
	const sameAs = serviceOfferingSameAs(service.slug)
	return {
		"@context": "https://schema.org",
		"@type": "Service",
		"@id": `${url}#service`,
		name: service.title,
		...(alternateName ? { alternateName } : {}),
		description: service.description,
		url,
		serviceType,
		...(sameAs ? { sameAs } : {}),
		category: service.category,
		// Same coverage as LocalBusiness, by @id. Place expansions live on
		// the sitewide Plumber node so service pages do not repeat them.
		areaServed: serviceAreaRefsJsonLd(),
		provider: { "@id": businessId },
		brand: { "@type": "Brand", name: siteConfig.name },
		hoursAvailable: hours,
		availableChannel: {
			"@type": "ServiceChannel",
			serviceUrl: absoluteUrl("/contact"),
			servicePhone: {
				"@type": "ContactPoint",
				telephone: siteConfig.phoneE164,
				contactType: "customer service",
				hoursAvailable: hours,
			},
		},
	}
}

/**
 * FAQ answers that still should not be amplified into Service FAQPage schema:
 * unverified marketing (guarantees, warranties, certification, experience,
 * speed) and duration promises. Confirmed CSLB license copy, "does not pump"
 * answers, and county pumping-interval guidance stay eligible. Pumping as a
 * Wade's service offer stays held. Visible HTML is unchanged.
 */
export const heldFaqClaim =
	/guarantee|warrant|certified|years of experience|\bprompt\b|\bimmediate(?:ly)?\b|\bquickly\b|\bsame-week\b|\b(?:few|several|\d+)\s+(?:hours?|days?)\b|\bwithin (?:a few )?(?:hours?|days?)\b|\btakes? (?:a few |several )?(?:hours?|days?)\b|\bwe offer septic(?: tank)? pumping\b|\boffer(?:s|ing)? septic(?: tank)? pumping\b/i

/** FAQPage for a service page, built from the same pairs the page shows. */
export function serviceFaqJsonLd(
	faqs: Array<{ question: string; answer: string }>,
) {
	const eligible = faqs.filter(
		(faq) =>
			faq.question.trim().endsWith("?") &&
			!heldFaqClaim.test(`${faq.question} ${faq.answer}`),
	)
	return eligible.length ? faqPageJsonLd(eligible) : null
}

/** Pull ### Question / answer pairs from markdown for FAQPage schema. */
export function extractFaqPairs(markdown: string) {
	const pairs: Array<{ question: string; answer: string }> = []
	const blocks = markdown.split(/^###\s+/m).slice(1)

	for (const block of blocks) {
		const newline = block.indexOf("\n")
		if (newline === -1) continue
		const question = block.slice(0, newline).trim()
		const answer = block
			.slice(newline + 1)
			.split(/\n##\s+/)[0]
			?.replace(/\[([^\]]+)]\([^)]+\)/g, "$1")
			.replace(/[#>*_`]/g, "")
			.replace(/\s+/g, " ")
			.trim()
		if (question && answer && answer.length > 20) {
			pairs.push({ question, answer })
		}
	}

	return pairs
}

/**
 * Santa Cruz County already has a sitewide AdministrativeArea @id. Towns in
 * that county point at it. Los Gatos, Saratoga, and Las Lomas stay a named
 * county without a sitewide @id so we never imply countywide coverage.
 */
export function containedInCountyJsonLd(county: ServiceAreaCounty) {
	if (county === "Santa Cruz County") {
		return { "@id": santaCruzCountyId }
	}
	return {
		"@type": "AdministrativeArea",
		name: countywideAreaName(county),
	}
}

/** Reuse only the communities and counties already shown in the coverage map. */
export function serviceAreaPlaceJsonLd(location: ServiceAreaLocation) {
	const sameAs = townPlaceSameAs(location.slug)
	return {
		"@type": "Place",
		"@id": `${absoluteUrl(location.href)}#area`,
		name: location.name,
		url: absoluteUrl(location.href),
		containedInPlace: containedInCountyJsonLd(location.county),
		...(sameAs ? { sameAs } : {}),
	}
}

export function serviceAreasJsonLd() {
	return [
		santaCruzCountyJsonLd,
		...serviceAreaLocations.map(serviceAreaPlaceJsonLd),
	]
}

/** @id pointers to the Place and county nodes expanded on /service-areas. */
export function serviceAreaRefsJsonLd() {
	return [
		{ "@id": santaCruzCountyId },
		...serviceAreaLocations.map((location) => ({
			"@id": `${absoluteUrl(location.href)}#area`,
		})),
	]
}

/**
 * areaServed must be Santa Cruz County plus every town hub, and must never
 * name Santa Clara County or Monterey County as countywide coverage.
 */
export function expectedAreaServedIds() {
	return [
		santaCruzCountyId,
		...serviceAreaLocations.map(
			(location) => `${absoluteUrl(location.href)}#area`,
		),
	]
}

export function areaServedIds(areas: unknown): string[] {
	if (!Array.isArray(areas)) return []
	return areas.flatMap((area) => {
		if (!area || typeof area !== "object" || !("@id" in area)) return []
		const id = (area as { "@id"?: unknown })["@id"]
		return typeof id === "string" ? [id] : []
	})
}

export function areaServedDriftIssues(areas: unknown): string[] {
	const issues: string[] = []
	if (!Array.isArray(areas)) return ["areaServed is not a list"]

	const names = areas.flatMap((area) => {
		if (!area || typeof area !== "object" || !("name" in area)) return []
		const name = (area as { name?: unknown }).name
		return typeof name === "string" ? [name] : []
	})
	const ids = areaServedIds(areas)
	const expectedIds = expectedAreaServedIds()
	const expectedCounty = countywideAreaName("Santa Cruz County")

	if (ids.length) {
		for (const id of expectedIds) {
			if (!ids.includes(id)) issues.push(`areaServed missing ${id}`)
		}
		for (const id of ids) {
			if (!expectedIds.includes(id)) issues.push(`areaServed extra ${id}`)
		}
	}

	if (names.length) {
		if (!names.includes(expectedCounty))
			issues.push(`areaServed missing ${expectedCounty}`)
		for (const location of serviceAreaLocations) {
			if (!names.includes(location.name))
				issues.push(`areaServed missing ${location.name}`)
		}
		const allowed = new Set([
			expectedCounty,
			...serviceAreaLocations.map((location) => location.name),
		])
		for (const name of names) {
			if (!allowed.has(name)) issues.push(`areaServed extra ${name}`)
		}
	} else if (!ids.length) {
		issues.push("areaServed missing ids and names")
	}

	for (const forbidden of forbiddenCountywideAreaNames) {
		if (names.includes(forbidden))
			issues.push(`areaServed names ${forbidden} countywide`)
	}
	return issues
}

export function offerCatalogDriftIssues(
	catalog: unknown,
	services: ListedService[],
): string[] {
	const issues: string[] = []
	if (!catalog || typeof catalog !== "object") {
		return ["hasOfferCatalog missing"]
	}
	const items = (catalog as { itemListElement?: unknown }).itemListElement
	if (!Array.isArray(items)) return ["hasOfferCatalog has no offers"]
	const urls = items.flatMap((item) => {
		if (!item || typeof item !== "object") return []
		const offered = (item as { itemOffered?: { url?: unknown } }).itemOffered
		const url = offered?.url
		return typeof url === "string" ? [url] : []
	})
	const expected = new Set(
		orderedListedServices(services)
			.slice(0, LISTED_SERVICE_CATALOG_LIMIT)
			.map((service) => `${siteConfig.url}/service-offerings/${service.slug}`),
	)
	for (const url of expected) {
		if (!urls.includes(url)) issues.push(`hasOfferCatalog missing ${url}`)
	}
	for (const url of urls) {
		if (!expected.has(url)) issues.push(`hasOfferCatalog extra ${url}`)
		if (/septic-pumping|septic-tank-cleaning-and-pumping/i.test(url))
			issues.push(`hasOfferCatalog includes retired pumping URL ${url}`)
	}
	return issues
}

export function serviceAreaJsonLd(document: ContentDocument, cityName: string) {
	const location = serviceAreaLocations.find(
		(area) => area.href === `/${document.slug}`,
	)
	const url = absoluteUrl(`/${document.slug}`)
	return {
		"@context": "https://schema.org",
		"@type": "Service",
		"@id": `${url}#service`,
		name: `${document.title}`,
		description: document.description,
		url,
		serviceType: "Plumbing and septic services",
		provider: { "@id": businessId },
		areaServed: location
			? serviceAreaPlaceJsonLd(location)
			: { "@type": "Place", name: cityName },
		hoursAvailable: openingHoursJsonLd(),
	}
}

/**
 * WebPage node for a town hub. Connects `${url}#webpage` to the town
 * Service, the mapped Place, the sitewide LocalBusiness, and the WebSite.
 */
export function serviceAreaWebPageJsonLd(
	document: ContentDocument,
	cityName: string,
) {
	const location = serviceAreaLocations.find(
		(area) => area.href === `/${document.slug}`,
	)
	const url = absoluteUrl(`/${document.slug}`)
	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		"@id": `${url}#webpage`,
		url,
		name: document.title,
		description: document.description,
		isPartOf: { "@id": websiteId },
		about: location
			? { "@id": `${absoluteUrl(location.href)}#area` }
			: { "@type": "Place", name: cityName },
		mainEntity: { "@id": `${url}#service` },
		publisher: { "@id": businessId },
		speakable: speakableSpecificationJsonLd(),
		...(document.image
			? {
					primaryImageOfPage: {
						"@type": "ImageObject",
						url: absoluteUrl(document.image),
					},
				}
			: {}),
	}
}

export function definedTermJsonLd({
	name,
	description,
	url,
	inDefinedTermSet,
}: {
	name: string
	description: string
	url: string
	inDefinedTermSet: string
}) {
	return {
		"@context": "https://schema.org",
		"@type": "DefinedTerm",
		name,
		description,
		url: absoluteUrl(url),
		inDefinedTermSet: absoluteUrl(inDefinedTermSet),
	}
}

export function definedTermSetJsonLd({
	name,
	description,
	url,
	terms,
}: {
	name: string
	description: string
	url: string
	terms: Array<{ name: string; description: string; url: string }>
}) {
	return {
		"@context": "https://schema.org",
		"@type": "DefinedTermSet",
		name,
		description,
		url: absoluteUrl(url),
		hasDefinedTerm: terms.map((term) => ({
			"@type": "DefinedTerm",
			name: term.name,
			description: term.description,
			url: absoluteUrl(term.url),
			inDefinedTermSet: absoluteUrl(url),
		})),
	}
}

/** Best-effort city label from service-area slug or title. */
export function cityNameFromServiceArea(document: ContentDocument) {
	const location = serviceAreaLocations.find(
		(area) => area.href === `/${document.slug}`,
	)
	if (location) return location.name

	const fromSlug = document.slug
		.replace(/^service-area\//, "")
		.replace(/-ca-plumbing-septic-services$/, "")
		.split("-")
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(" ")
	if (fromSlug && fromSlug.length > 2) return fromSlug

	const titleMatch = document.title.match(
		/^(.+?)\s+(?:Plumbing|CA|California)/i,
	)
	return titleMatch?.[1]?.trim() || document.title
}
