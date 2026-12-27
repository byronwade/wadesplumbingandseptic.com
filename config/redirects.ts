import { siteConfig } from "../lib/site"

export type SiteRedirect = {
	source: string
	destination: string
	permanent?: boolean
	statusCode?: 301 | 302 | 307 | 308
	has?: Array<{ type: "host"; value: string }>
	missing?: Array<{ type: "host"; value: string }>
}

/** Short city URLs from WordPress content → canonical service-area pages. */
const SERVICE_AREA_CITIES = [
	"amesti",
	"aptos",
	"aptos-hills-larkin-valley",
	"ben-lomond",
	"bonny-doon",
	"boulder-creek",
	"brookdale",
	"capitola",
	"corralitos",
	"davenport",
	"day-valley",
	"felton",
	"freedom",
	"interlaken",
	"la-selva-beach",
	"las-lomas",
	"live-oak",
	"lompico",
	"los-gatos",
	"mount-hermon",
	"paradise-park",
	"pasatiempo",
	"rio-del-mar",
	"santa-cruz",
	"saratoga",
	"scotts-valley",
	"soquel",
	"twin-lakes",
	"watsonville",
	"zayante",
] as const

/** Service categories that listed the same services as a main category. */
const SERVICE_CATEGORY_ALIASES = [
	["residential-plumbing", "plumbing"],
	["specialty-services", "plumbing"],
	["commercial-plumbing", "commercial"],
	["septic-services", "septic"],
] as const

/**
 * Retired service slugs that already 308 under /service-offerings/.
 * The /services/ prefix must land on the live URL in one hop.
 */
const RETIRED_SERVICE_SLUGS = [
	["hydro-jetting-for-drain-clearing", "/service-offerings/hydro-jetting"],
	["storm-drain-clearing", "/service-offerings/storm-drain-cleaning"],
	[
		"shower-head-replacement",
		"/service-offerings/shower-installation-and-repair",
	],
	[
		"septic-pumping",
		"/service-offerings/septic-tank-inspection-and-assessment",
	],
	[
		"septic-tank-cleaning-and-pumping",
		"/service-offerings/septic-tank-inspection-and-assessment",
	],
	["septic-installation", "/service-offerings/septic-system-installation"],
	["commercial-repairs", "/service-offerings/commercial-plumbing-maintenance"],
	[
		"alternative-septic-system-installation",
		"/service-offerings/engineered-septic-system-installation",
	],
] as const

/**
 * Former brand domain. Requests must 301 to the www origin with the same
 * path. Query strings are forwarded in `redirectLocationUrl`.
 */
export const LEGACY_SITE_HOSTS = ["wadesinc.io", "www.wadesinc.io"] as const

function legacyHostRedirects(): SiteRedirect[] {
	return LEGACY_SITE_HOSTS.flatMap((host) =>
		(
			[
				{ source: "/", destination: `${siteConfig.url}/` },
				{ source: "/:path*", destination: `${siteConfig.url}/:path*` },
			] as const
		).map((route) => ({
			...route,
			has: [{ type: "host" as const, value: host }],
			statusCode: 301 as const,
		})),
	)
}

function isParameterizedSource(source: string) {
	return source.includes(":") || source.includes("*")
}

function pathSegments(source: string) {
	return source.replace(/\/$/, "").split("/").filter(Boolean)
}

/** WordPress-era prefixes that rewrite to /:slug and would otherwise chain. */
const CATCH_ALL_PREFIXES = ["/lp", "/expert-tips"] as const

/**
 * `/lp/:slug` and `/expert-tips/:slug` rewrite to `/:slug`. If that slug is
 * itself a redirect, crawlers see a two-hop chain. Emit one-hop aliases so
 * those prefixes land on the live URL.
 */
export function catchAllPrefixBypasses(rules: SiteRedirect[]): SiteRedirect[] {
	const exactSources = new Set(
		rules
			.filter(
				(rule) => !rule.has?.length && !isParameterizedSource(rule.source),
			)
			.map((rule) => rule.source),
	)
	const extras: SiteRedirect[] = []
	for (const rule of rules) {
		if (rule.has?.length || isParameterizedSource(rule.source)) continue
		if (pathSegments(rule.source).length !== 1) continue
		for (const prefix of CATCH_ALL_PREFIXES) {
			const from = `${prefix}${rule.source}`
			if (exactSources.has(from)) continue
			extras.push({
				source: from,
				destination: rule.destination,
				permanent: true,
			})
			exactSources.add(from)
		}
	}
	return extras
}

/** Routing configuration shared by Next and the server-side search inventory. */
const configuredRedirects: SiteRedirect[] = [
	...legacyHostRedirects(),
	// Retired availability pages resolve directly to a schedulable service.
	{
		source: "/emergency-plumber-santa-cruz-county",
		destination: "/contact",
		permanent: true,
	},
	{
		source: "/service-category/emergency-services",
		destination: "/services",
		permanent: true,
	},
	...[
		[
			"emergency-septic-solutions-santa-cruz",
			"/service-offerings/septic-tank-repair-and-replacement",
		],
		[
			"from-clogs-to-catastrophes-a-plumbers-guide-to-home-emergencies",
			"/contact",
		],
		[
			"how-to-handle-a-clogged-drain-or-sewer-line",
			"/service-offerings/drain-cleaning",
		],
		// Wade's installs septic systems and does not offer tank pumping.
		[
			"septic-pumping-essentials-santa-cruz",
			"/service-offerings/septic-tank-inspection-and-assessment",
		],
		[
			"understanding-the-cost-of-septic-pumping-in-santa-cruz-county",
			"/service-offerings/septic-tank-inspection-and-assessment",
		],
	].flatMap(([slug, destination]) => [
		{ source: `/${slug}`, destination, permanent: true },
		{ source: `/expert-tips/${slug}`, destination, permanent: true },
	]),
	{ source: "/about", destination: "/about-us", permanent: true },
	{
		source: "/review",
		destination: siteConfig.googleReviewUrl,
		permanent: true,
	},
	{ source: "/blog", destination: "/expert-tips", permanent: true },
	{ source: "/contact-us", destination: "/contact", permanent: true },
	{
		source: "/service-area",
		destination: "/service-areas",
		permanent: true,
	},
	...SERVICE_AREA_CITIES.flatMap((city) => [
		{
			source: `/service-area/${city}`,
			destination: `/service-area/${city}-ca-plumbing-septic-services`,
			permanent: true,
		},
		{
			source: `/service-area/${city}-ca`,
			destination: `/service-area/${city}-ca-plumbing-septic-services`,
			permanent: true,
		},
	]),
	{
		source: "/video-tutorials",
		destination: "/expert-tips",
		permanent: true,
	},
	{
		source: "/videos",
		destination: "/expert-tips",
		permanent: true,
	},
	{
		source: "/field-shorts",
		destination: "/expert-tips",
		permanent: true,
	},
	{
		source: "/shorts",
		destination: "/expert-tips",
		permanent: true,
	},
	{
		source: "/downloads",
		destination: "/expert-tips",
		permanent: true,
	},
	{
		source: "/about-us/financing",
		destination: "/financing",
		permanent: true,
	},
	{
		source: "/about-us/privacy-policy",
		destination: "/privacy-policy",
		permanent: true,
	},
	{
		source: "/about-us/jobs",
		destination: "/careers",
		permanent: true,
	},
	{
		source: "/about-us/warranties",
		destination: "/warranties",
		permanent: true,
	},
	{
		source: "/about-us/promotions",
		destination: "/financing",
		permanent: true,
	},
	{
		source: "/about-us/rebates",
		destination: "/rebates",
		permanent: true,
	},
	{
		source: "/about-us/franchise",
		destination: "/franchise",
		permanent: true,
	},
	{
		source: "/santa-cruz/water-heater-replacment",
		destination: "/service-area/santa-cruz/water-heater-installation",
		permanent: true,
	},
	// Category aliases that listed the same services as a main category.
	...SERVICE_CATEGORY_ALIASES.map(([alias, category]) => ({
		source: `/service-category/${alias}`,
		destination: `/service-category/${category}`,
		permanent: true,
	})),
	// Expert tip archives that repeated the Plumbing Tips archive.
	...["plumbing-maintenance", "santa-cruz-plumbing"].map((slug) => ({
		source: `/category/${slug}`,
		destination: "/category/plumbing-tips",
		permanent: true,
	})),
	// WordPress-era landing pages, each replaced by a fuller page.
	...[
		["/santa-cruz", "/service-area/santa-cruz-ca-plumbing-septic-services"],
		[
			"/santa-cruz/santa-cruz-plumbers-near-me",
			"/service-area/santa-cruz-ca-plumbing-septic-services",
		],
		["/santa-cruz/drain-clearing", "/service-area/santa-cruz/drain-cleaning"],
		[
			"/santa-cruz/water-heater-replacement",
			"/service-area/santa-cruz/water-heater-installation",
		],
		[
			"/santa-cruz/commercial-plumbing",
			"/service-offerings/commercial-plumbing-maintenance",
		],
		["/san-jose", "/service-areas"],
		["/monterey", "/service-areas"],
		["/promotions", "/financing"],
	].flatMap(([source, destination]) =>
		// The /lp/ and /expert-tips/ prefixes below would otherwise add a hop.
		(source.split("/").length === 2
			? [source, `/lp${source}`, `/expert-tips${source}`]
			: [source]
		).map((from) => ({ source: from, destination, permanent: true })),
	),
	// Same for the old category prefix, which maps straight onto these slugs.
	...SERVICE_CATEGORY_ALIASES.map(([alias, category]) => ({
		source: `/services/categories/${alias}`,
		destination: `/service-category/${category}`,
		permanent: true,
	})),
	{
		source: "/services/categories/:slug",
		destination: "/service-category/:slug",
		permanent: true,
	},
	{
		source: "/services/plumbing",
		destination: "/service-category/plumbing",
		permanent: true,
	},
	{
		source: "/services/septic",
		destination: "/service-category/septic",
		permanent: true,
	},
	{
		source: "/services/commercial",
		destination: "/service-category/commercial",
		permanent: true,
	},
	// Retired slugs need both prefixes so /services/{slug} does not hop
	// through /service-offerings/{slug} before the live page.
	...RETIRED_SERVICE_SLUGS.flatMap(([slug, destination]) =>
		[`/service-offerings/${slug}`, `/services/${slug}`].map((source) => ({
			source,
			destination,
			permanent: true,
		})),
	),
	{
		// WordPress-era aliases. Canonical service URLs live under
		// /service-offerings/. Ranked archives keep their HTML routes and
		// `{path}.md` twins (the slug matcher would otherwise treat
		// popular.md as a service slug).
		source: "/services/:slug((?!(?:popular|trending)(?:\\.md)?(?:/|$))[^/]+)",
		destination: "/service-offerings/:slug",
		permanent: true,
	},
	{
		source: "/service-category",
		destination: "/services",
		permanent: true,
	},
	{
		source: "/service-offerings",
		destination: "/services",
		permanent: true,
	},
	{
		source: "/homeowner-portal",
		destination: "/maintenance-guide",
		permanent: true,
	},
	{
		source: "/wp-sitemap.xml",
		destination: "/sitemap.xml",
		permanent: true,
	},
	{
		source: "/santa-cruz/septic-pumping",
		destination: "/service-offerings/septic-tank-inspection-and-assessment",
		permanent: true,
	},
	...["felton", "boulder-creek", "mount-hermon", "la-selva-beach"].map(
		(city) => ({
			source: `/service-area/${city}/septic-tank-cleaning-and-pumping`,
			destination: `/service-area/${city}-ca-plumbing-septic-services`,
			permanent: true,
		}),
	),
	// WordPress-era campaign LPs. Canonical service pages replaced them.
	// Include /lp/ and /expert-tips/ so those prefixes do not hop through /:slug.
	...[
		[
			"/septic-replacement-santa-cruz",
			"/service-offerings/septic-system-installation",
		],
		[
			"/engineered-septic-systems-santa-cruz-county",
			"/service-offerings/engineered-septic-system-installation",
		],
		[
			"/failed-septic-repair-replacement-santa-cruz-county",
			"/service-offerings/septic-tank-repair-and-replacement",
		],
		[
			"/plumbing-repair-services-santa-cruz-county",
			"/service-offerings/pipe-repair-and-replacement",
		],
		[
			"/water-main-sewer-line-repair-santa-cruz-county",
			"/service-offerings/water-line-repair-and-installation",
		],
	].flatMap(([source, destination]) =>
		[
			[source, destination],
			[`/lp${source}`, destination],
			[`/expert-tips${source}`, destination],
			[`${source}.md`, `${destination}.md`],
		].map(([from, to]) => ({
			source: from,
			destination: to,
			permanent: true,
		})),
	),
	{
		source: "/seasonal-septic-maintenance-santa-cruz",
		destination: "/septic-system-seasonal-maintenance-santa-cruz",
		permanent: true,
	},
	{
		source: "/expert-tips/seasonal-septic-maintenance-santa-cruz",
		destination: "/septic-system-seasonal-maintenance-santa-cruz",
		permanent: true,
	},
	{
		source: "/septic-system-components-santa-cruz-2",
		destination: "/septic-system-components-santa-cruz",
		permanent: true,
	},
	{
		source: "/expert-tips/septic-system-components-santa-cruz-2",
		destination: "/septic-system-components-santa-cruz",
		permanent: true,
	},
	{
		source: "/urgent-septic-failure-signs-santa-cruz",
		destination: "/septic-trouble-signs-santa-cruz",
		permanent: true,
	},
	{
		source: "/expert-tips/urgent-septic-failure-signs-santa-cruz",
		destination: "/septic-trouble-signs-santa-cruz",
		permanent: true,
	},
	{
		source: "/lp/:slug",
		destination: "/:slug",
		permanent: true,
	},
	{
		source: "/marketing/service-areas",
		destination: "/service-areas",
		permanent: true,
	},
	{
		source: "/pickens-county-ga",
		destination: "/service-areas",
		permanent: true,
	},
	{
		source: "/pickens-county-ga/:path*",
		destination: "/service-areas",
		permanent: true,
	},
	{
		// Ranked archives are real pages, not legacy article slugs.
		// Exclude `.md` twins too: `/expert-tips/popular.md` is not an article.
		source:
			"/expert-tips/:slug((?!(?:popular|trending)(?:\\.md)?(?:/|$))[^/]+)",
		destination: "/:slug",
		permanent: true,
	},
	{
		source:
			"/navigating-the-maze-how-to-locate-trustworthy-plumbing-services-nearby",
		destination: "/how-to-locate-trustworthy-plumbing-services-nearby",
		permanent: true,
	},
]

/**
 * Host rules first, then exact paths, then /lp and /expert-tips one-hop
 * aliases, then parameterized catch-alls. First match wins, so the aliases
 * must sit above `/lp/:slug` and `/expert-tips/:slug`.
 */
export const siteRedirects: SiteRedirect[] = [
	...configuredRedirects.filter((rule) => Boolean(rule.has?.length)),
	...configuredRedirects.filter(
		(rule) => !rule.has?.length && !isParameterizedSource(rule.source),
	),
	...catchAllPrefixBypasses(configuredRedirects),
	...configuredRedirects.filter(
		(rule) => !rule.has?.length && isParameterizedSource(rule.source),
	),
]

/** Literal, unconditional redirects. Legacy parameter routes are not search URLs. */
export const redirectSourcePaths = new Set(
	siteRedirects
		.filter(
			({ source, has, missing }) =>
				!source.includes(":") && !has?.length && !missing?.length,
		)
		.map(({ source }) => source),
)
