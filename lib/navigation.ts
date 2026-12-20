export type NavLink = {
	href: string
	label: string
	description?: string
}

export type MegaNavItem = NavLink & {
	icon:
		| "wrench"
		| "droplets"
		| "building"
		| "siren"
		| "users"
		| "star"
		| "briefcase"
		| "phone"
		| "badge"
		| "wallet"
		| "shield"
		| "help"
}

export const serviceNavLinks: MegaNavItem[] = [
	{
		href: "/services",
		label: "All Services",
		description:
			"Browse plumbing, septic, and commercial work across Santa Cruz County.",
		icon: "wrench",
	},
	{
		href: "/service-category/plumbing",
		label: "Residential Plumbing",
		description:
			"Leaks, drains, fixtures, water heaters, and whole-home repairs.",
		icon: "droplets",
	},
	{
		href: "/service-category/septic",
		label: "Septic Systems",
		description: "Installations with engineers, inspections, and repairs.",
		icon: "badge",
	},
	{
		href: "/service-category/commercial",
		label: "Commercial Plumbing",
		description: "Business, restaurant, and multi-unit service.",
		icon: "building",
	},
]

export const serviceMegaHighlights = [
	{
		href: "/service-offerings/engineered-septic-system-installation",
		label: "Engineered Septic Systems",
		description: "ATUs, mounds, and advanced installs for hard sites.",
	},
	{
		href: "/service-offerings/septic-system-installation",
		label: "Septic System Installation",
		description: "New and replacement systems, built alongside engineers.",
	},
	{
		href: "/service-offerings/hydro-jetting",
		label: "Hydro Jetting",
		description: "High-pressure clearing for stubborn drain buildup.",
	},
] as const

/** Everyday plumbing first, then septic, for the phone menu shortlist. */
export const mobilePopularServices = [
	{
		href: "/service-offerings/drain-cleaning",
		label: "Drain Cleaning",
		description: "Clogs, slow drains, and main line clearing.",
	},
	{
		href: "/service-offerings/water-heater-installation",
		label: "Water Heaters",
		description: "Tank and tankless water heater installation.",
	},
	...serviceMegaHighlights,
] as const

export const companyNavLinks: MegaNavItem[] = [
	{
		href: "/about-us",
		label: "About Us",
		description: "Family-owned local plumbing and septic team.",
		icon: "users",
	},
	{
		href: "/facts",
		label: "Company Facts",
		description:
			"Hours, license, service area, and what Wade's does not offer.",
		icon: "badge",
	},
	{
		href: "/testimonials",
		label: "Customer Reviews",
		description: "What homeowners and partners say about Wade’s.",
		icon: "star",
	},
	{
		href: "/careers",
		label: "Careers",
		description: "Join the Wade’s field and office team.",
		icon: "briefcase",
	},
	{
		href: "/contact",
		label: "Contact",
		description: "Call, message, or request a free quote.",
		icon: "phone",
	},
	{
		href: "/faq",
		label: "FAQ",
		description: "Straight answers about service, timing, and next steps.",
		icon: "help",
	},
	{
		href: "/financing",
		label: "Financing",
		description: "Options that make larger projects more manageable.",
		icon: "wallet",
	},
	{
		href: "/warranties",
		label: "Warranties",
		description: "Coverage details for workmanship and materials.",
		icon: "shield",
	},
]

/** Top-level links shown after Services and before Company. */
export const midNavLinks: NavLink[] = [
	{ href: "/service-areas", label: "Service Area" },
	{ href: "/expert-tips", label: "Expert Tips" },
]

export const primaryNavLinks: NavLink[] = [
	{ href: "/", label: "Home" },
	...midNavLinks,
]
