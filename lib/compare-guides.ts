/**
 * Homeowner comparison hub. Shared by the `/compare` route, markdown twin,
 * breadcrumbs, sitemap, and llms files so the eight guides cannot drift.
 */
export const COMPARE_HUB_PATH = "/compare"

export const compareHub = {
	title: "Compare Plumbing and Septic Options",
	breadcrumbLabel: "Compare Guides",
	eyebrow: "Homeowner guides",
	description:
		"Side-by-side plumbing and septic choice guides for Santa Cruz County homeowners. Quotes are free. Wade's does not pump tanks.",
} as const

export const compareGuidePathnames = [
	"/compare/conventional-vs-engineered-septic",
	"/compare/septic-repair-vs-replacement",
	"/compare/hydro-jetting-vs-snaking",
	"/compare/repair-vs-replace-water-heater",
	"/compare/tank-vs-tankless-water-heater",
	"/compare/heat-pump-vs-gas-tankless-water-heater",
	"/compare/copper-vs-pex-repiping",
	"/compare/trenchless-vs-open-trench-sewer-replacement",
] as const

export type CompareGuidePathname = (typeof compareGuidePathnames)[number]

export function compareGuideSlugFromPathname(pathname: string) {
	return pathname.replace(/^\//, "")
}

export function isCompareGuideSlug(slug: string) {
	return slug.startsWith("compare/")
}

/** Live compare pages in hub order. Missing files drop out so CI can fail closed. */
export function selectCompareGuides<T extends { slug: string }>(
	pages: T[],
): T[] {
	const bySlug = new Map(pages.map((page) => [page.slug, page]))
	return compareGuidePathnames.flatMap((pathname) => {
		const page = bySlug.get(compareGuideSlugFromPathname(pathname))
		return page ? [page] : []
	})
}
