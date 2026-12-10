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
