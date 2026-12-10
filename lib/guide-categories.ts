import { postCategoryAliases } from "@/lib/post-categories"

/**
 * Display order for the Expert Tips full catalog. Labels come from the first
 * alias on each category archive so the catalog and /category/* pages stay in
 * sync. Keep this list aligned with `postCategoryAliases`.
 */
export const guideCategorySlugs = [
	"plumbing-tips",
	"septic-issues-in-santa-cruz-county",
	"septic-maintenance",
	"diy-projects",
] as const

export type GuideCategorySlug = (typeof guideCategorySlugs)[number]

export function isGuideCategorySlug(value: string): value is GuideCategorySlug {
	return (guideCategorySlugs as readonly string[]).includes(value)
}

export function guideCategoryLabel(slug: string) {
	return postCategoryAliases[slug]?.[0] ?? slug
}

/**
 * Same rules as `taxonomySlug` in lib/content.ts. Kept here so the catalog
 * component can render in CI without importing the server-only content loader.
 */
export function guideTopicSlug(value: string) {
	return value
		.toLowerCase()
		.replace(/&/g, "and")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "")
}

/**
 * One catalog column per guide. Own-category slugs win so "Septic Maintenance"
 * stays on /category/septic-maintenance even though that label is also an
 * alias on the septic-issues archive. Alias-only labels such as "Plumbing
 * Maintenance" follow the archive they already resolve to.
 */
export function catalogSlugForGuide(
	category: string,
): GuideCategorySlug | "other" {
	const topic = guideTopicSlug(category)
	if (isGuideCategorySlug(topic)) return topic

	const aliasHits = guideCategorySlugs.filter((slug) =>
		(postCategoryAliases[slug] ?? []).includes(category),
	)
	if (aliasHits.length === 1) return aliasHits[0]
	if (aliasHits.length > 1) {
		return aliasHits.find((slug) => slug === topic) ?? aliasHits[0]
	}
	return "other"
}
