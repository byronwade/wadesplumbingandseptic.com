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
		"DIY plumbing projects for Santa Cruz County homeowners, with clear steps and the point where a licensed plumber should take over. Quotes are free.",
	"plumbing-tips":
		"Plumbing tips for Santa Cruz County homes, from leaks and drains to water heaters and everyday maintenance. Call for a free quote.",
	"septic-maintenance":
		"Septic maintenance guidance for Santa Cruz County homes, including inspections, drainfield care, and what Wade's does not pump. Quotes are free.",
}
