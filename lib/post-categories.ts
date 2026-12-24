/**
 * Expert-tip category archives, including WordPress-era slug aliases that still
 * resolve to live posts. Shared by the route and the sitemap.
 */
export const postCategoryAliases: Record<string, string[]> = {
	// The first label names the archive, so it must differ from every other slug's.
	"septic-issues-in-santa-cruz-county": [
		"Septic Guidance",
		"Septic Maintenance",
		"Santa Cruz Plumbing",
	],
	"diy-projects": ["DIY Projects"],
	"plumbing-tips": ["Plumbing Tips", "Plumbing Maintenance"],
	"septic-maintenance": ["Septic Maintenance"],
}

/** Complete meta descriptions for category archives, 120 to 155 characters. */
export const postCategoryDescriptions: Record<string, string> = {
	"septic-issues-in-santa-cruz-county":
		"Septic guidance for Santa Cruz County homeowners: inspections, drainfields, and system care. Wade's does not pump tanks. Quotes are free.",
	"diy-projects":
		"DIY plumbing projects for Santa Cruz County homeowners. We mark the point where a licensed plumber should take over. Quotes are free.",
	"plumbing-tips":
		"Plumbing tips for Santa Cruz County homes, from leaks and drains to water heaters and everyday maintenance. Call for a free quote.",
	"septic-maintenance":
		"Septic maintenance guidance for Santa Cruz County homes. Inspections, drainfield care, and what Wade's does not pump. Quotes are free.",
}

/**
 * Local SERP titles for category archives. `documentTitle` appends the brand
 * when the combined length stays within TITLE_MAX; longer titles stand alone.
 */
export const postCategoryTitles: Record<string, string> = {
	"septic-issues-in-santa-cruz-county": "Septic Guidance in Santa Cruz County",
	"diy-projects": "DIY Projects in Santa Cruz County",
	"plumbing-tips": "Plumbing Tips in Santa Cruz County",
	"septic-maintenance": "Septic Maintenance in Santa Cruz County",
}

/** Hero and Open Graph image shared with the Expert Tips index. */
export const postCategoryArchiveImage = "/images/team/byron-working.webp"

export function postCategoryArchiveLabel(
	slug: string,
	fallbackLabel: string,
): string {
	return postCategoryAliases[slug]?.[0] ?? fallbackLabel
}

export function postCategoryArchiveTitle(slug: string, label: string): string {
	const titled = postCategoryTitles[slug]
	if (titled) return titled
	if (/santa cruz county/i.test(label)) return label
	return `${label} in Santa Cruz County`
}

export function postCategoryArchiveDescription(
	slug: string,
	label: string,
): string {
	return (
		postCategoryDescriptions[slug] ??
		`Santa Cruz County plumbing and septic articles in ${label}, written for local homeowners. Quotes are free.`
	)
}
