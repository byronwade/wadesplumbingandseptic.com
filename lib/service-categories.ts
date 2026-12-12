/**
 * Service category archives. Shared by the route and the sitemap so the
 * inventory cannot drift.
 */
export const serviceCategories = {
	plumbing: {
		label: "Residential Plumbing",
		contentCategory: "Plumbing",
		description:
			"Residential plumbing repairs, drains, water heaters, fixtures, piping, and sewers for Santa Cruz County homes. Quotes are free.",
		image: "/images/work/precision-valve-installation.webp",
	},
	commercial: {
		label: "Commercial Plumbing",
		contentCategory: "Commercial",
		description:
			"Commercial plumbing repairs, drains, grease traps, backflow devices, and water heaters for Santa Cruz County businesses. Quotes are free.",
		image: "/images/services/commercial-plumbing.webp",
	},
	septic: {
		label: "Septic",
		contentCategory: "Septic",
		description:
			"Septic inspections, repairs, permitting, and engineered installation for Santa Cruz County homes. Wade's does not pump tanks.",
		image: "/images/work/engineered-septic-hero.webp",
	},
} as const

export type ServiceCategorySlug = keyof typeof serviceCategories

export const serviceCategorySlugs = Object.keys(
	serviceCategories,
) as ServiceCategorySlug[]
