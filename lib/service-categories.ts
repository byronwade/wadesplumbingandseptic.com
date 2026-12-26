/**
 * Service category archives. Shared by the route and the sitemap so the
 * inventory cannot drift.
 */
export const serviceCategories = {
	plumbing: {
		label: "Residential Plumbing",
		pageTitle: "Residential Plumbing Services in Santa Cruz County",
		contentCategory: "Plumbing",
		description:
			"Residential plumbing repairs, drains, water heaters, fixtures, piping, and sewers for Santa Cruz County homes. Quotes are free.",
		image: "/images/work/precision-valve-installation.webp",
	},
	commercial: {
		label: "Commercial",
		pageTitle: "Commercial Plumbing in Santa Cruz County",
		contentCategory: "Commercial",
		description:
			"Commercial plumbing repairs, drains, grease traps, backflow devices, and water heaters for Santa Cruz County businesses. Quotes are free.",
		image: "/images/work/commercial-plumbing-installation.webp",
	},
	septic: {
		label: "Septic",
		pageTitle: "Septic Installation in Santa Cruz County",
		contentCategory: "Septic",
		description:
			"New and engineered septic system installation alongside engineers for Santa Cruz County homes. Inspections and repairs. Wade's does not pump tanks.",
		image: "/images/work/engineered-septic-hero.webp",
	},
} as const

export type ServiceCategorySlug = keyof typeof serviceCategories

export const serviceCategorySlugs = Object.keys(
	serviceCategories,
) as ServiceCategorySlug[]
