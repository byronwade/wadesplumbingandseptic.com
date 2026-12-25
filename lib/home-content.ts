import {
	assistantIntentFaqs,
	drainCleaningFaq,
	drainCleaningPermitFaq,
	engineeredSepticInstallFaq,
	engineeredSepticWhenNeededFaq,
	septicDesignVersusInstallFaq,
	septicInstallPermitFaq,
	waterHeaterInstallFaq,
	waterHeaterPermitFaq,
} from "@/lib/public-facts"
import { siteConfig } from "@/lib/site"

export const serviceGroups = [
	{
		title: "Residential Plumbing",
		href: "/service-offerings/residential-plumbing",
		linkLabel: "Residential plumbing",
		image: "/images/work/precision-valve-installation.webp",
		description: "Repairs and installs done cleanly, honestly, and to code.",
		items: [
			"Leak detection & repair",
			"Water heater installation & replacement",
			"Fixture installation & repair",
			"Pipe replacement & repiping",
			"Drain cleaning & unclogging",
		],
	},
	{
		title: "Commercial Plumbing",
		href: "/service-category/commercial",
		linkLabel: "Commercial services",
		image: "/images/work/commercial-plumbing-installation.webp",
		description:
			"Commercial plumbing and septic work that keeps the building operating.",
		items: [
			"Commercial water heaters",
			"Backflow prevention",
			"Code compliance updates",
			"Restaurant & kitchen plumbing",
		],
	},
	{
		title: "New Construction Plumbing",
		href: "/service-offerings/new-construction-plumbing",
		linkLabel: "New construction plumbing",
		image: "/images/work/new-construction-rough-in.webp",
		description:
			"Code-compliant plumbing planned from rough-in through final testing.",
		items: [
			"Plumbing system design",
			"Rough-in plumbing",
			"Fixture installation",
			"Final inspections & testing",
		],
	},
]

export const craftFeature = {
	src: "/images/work/engineered-septic-hero.webp",
	alt: "Engineered septic installation on a Santa Cruz County hillside",
	caption: "Engineered septic installation",
} as const

export const craftDetails = [
	{
		src: "/images/work/engineered-retaining-wall.webp",
		alt: "Engineered septic retaining wall and control panel in Santa Cruz County",
		caption: "Retaining wall and controls",
	},
	{
		src: "/images/work/advanced-septic-control-panel.webp",
		alt: "Advanced septic control panel and system access points",
		caption: "Advanced septic control system",
	},
] as const

export const craftCloseups = [
	{
		src: "/images/work/precision-valve-installation.webp",
		alt: "Precision valve installation on a Santa Cruz County plumbing job",
		caption: "Precision valve installation",
	},
	{
		src: "/images/work/new-construction-rough-in.webp",
		alt: "New construction plumbing rough-in on a Santa Cruz County foundation",
		caption: "New construction rough-in",
	},
] as const

export const crewPhoto = {
	src: "/images/team/wades-team.webp",
	alt: "The Wade's Plumbing and Septic crew",
	caption: "The Wade's crew",
} as const

export const localAtmosphere = {
	src: "/images/locations/santa-cruz-redwoods.webp",
	alt: "Redwood forest in Santa Cruz County",
	caption: "Santa Cruz County redwoods",
} as const

export const workGallery = [
	craftFeature,
	...craftDetails,
	...craftCloseups,
] as const

export const trustedBrands = [
	{
		src: "/images/partners/bradfordwhite.webp",
		alt: "Bradford White",
		width: 300,
		height: 116,
	},
	{
		src: "/images/partners/navien.webp",
		alt: "Navien",
		width: 900,
		height: 180,
	},
	{
		src: "/images/partners/kohler.webp",
		alt: "Kohler",
		width: 900,
		height: 195,
	},
	{
		src: "/images/partners/grohe.webp",
		alt: "Grohe",
		width: 480,
		height: 300,
	},
	{
		src: "/images/partners/grundfos.webp",
		alt: "Grundfos",
		width: 900,
		height: 130,
	},
] as const

export const heroStats = [
	{ label: "License", value: `CSLB #${siteConfig.licenseNumber}` },
	{
		label: "Classes",
		value: siteConfig.licenseClassifications
			.map((item) => item.code)
			.join(" & "),
	},
	{ label: "Pricing", value: "Flat-rate quotes" },
	{ label: "Hours", value: "Mon to Fri, 9 to 5" },
] as const

/**
 * Hero shortcuts: the four jobs most visitors arrive with, so a phone visitor
 * reaches the right page in one tap instead of opening the menu.
 */
export const heroQuickLinks = [
	{
		label: "Drains & sewer",
		detail: "Clogs, backups, inspections",
		href: "/service-offerings/drain-cleaning",
		icon: "pipe",
	},
	{
		label: "Water heaters",
		detail: "Tank and tankless installs",
		href: "/service-offerings/water-heater-installation",
		icon: "fire",
	},
	{
		label: "Leaks & pipes",
		detail: "Detection, repair, repiping",
		href: "/service-offerings/leak-detection",
		icon: "wrench",
	},
	{
		label: "Septic systems",
		detail: "Install, repair, engineered",
		href: "/service-category/septic",
		icon: "hardhat",
	},
] as const

/**
 * Proof bar under the hero. Only facts the business has confirmed: the CSLB
 * license, Santa Cruz County service, and how pricing works.
 */
export const proofPoints = [
	{
		title: "Licensed & insured",
		detail: `CSLB #${siteConfig.licenseNumber} (${siteConfig.licenseClassifications.map((item) => item.code).join(", ")})`,
		icon: "shield",
	},
	{
		title: "Family owned",
		detail: "Serves Santa Cruz County",
		icon: "home",
	},
	{
		title: "Flat-rate pricing",
		detail: "Quoted on site before work begins",
		icon: "wallet",
	},
	{
		title: "Free quotes",
		detail: "Straight answers, no sales pressure",
		icon: "handshake",
	},
] as const

/**
 * How a job runs, start to finish. Each step restates a fact published
 * elsewhere on the site (free quotes, flat-rate pricing, licensed work), so
 * the section explains the process without adding new claims.
 */
export const processSteps = [
	{
		title: "Call or email",
		text: `Talk to a real person at ${siteConfig.phone} during office hours, or email ${siteConfig.email}.`,
	},
	{
		title: "On-site look and a flat-rate quote",
		text: "We see the problem in person, explain the options, and give you a flat-rate price before any work begins. Quotes are free.",
	},
	{
		title: "Licensed work, done to code",
		text: `Planned and permitted where the job needs it, under ${siteConfig.licenses}.`,
	},
	{
		title: "Clean finish and walkthrough",
		text: "We clean up, show you what was done, and answer questions before we leave.",
	},
] as const

/**
 * Homepage FAQ, also published as FAQPage schema. Keep this to the company
 * facts and the services the homepage actually leads with. Service-specific
 * who/permit pairs live on those service pages and on /facts.
 */
export const faqs = [
	...assistantIntentFaqs({ place: "Santa Cruz County" }),
	septicInstallPermitFaq(),
	septicDesignVersusInstallFaq(),
	waterHeaterInstallFaq(),
	waterHeaterPermitFaq(),
	drainCleaningFaq(),
	drainCleaningPermitFaq(),
	engineeredSepticInstallFaq(),
	engineeredSepticWhenNeededFaq(),
	{
		question: "What does Wade's Plumbing & Septic do?",
		answer: `Wade's Plumbing & Septic is a family-owned plumbing and septic company in ${siteConfig.address.city}, California. We serve ${siteConfig.serviceArea}, licensed under ${siteConfig.licenses}. Work includes residential and commercial plumbing, drains, sewer and water heaters, plus new and engineered septic installation alongside engineers.`,
	},
	{
		question: "Does Wade's pump septic tanks?",
		answer:
			"No. Wade's Plumbing & Septic does not offer septic tank pumping. We install, repair and replace septic systems, including engineered systems built alongside engineers. For routine pumping, contact a septic pumping company.",
	},
	{
		question: "Are quotes free, and how is pricing set?",
		answer: `Yes, quotes are free. ${siteConfig.pricing}`,
	},
	{
		question: "What are your hours?",
		answer: `Wade's office hours are ${siteConfig.hours}. Call ${siteConfig.phone} during those hours or email ${siteConfig.email}.`,
	},
	{
		question: "What are the signs of a failing septic system?",
		answer:
			"Slow drains, gurgling fixtures, sewage odors or backups, and soggy spots over the drainfield. Call for an inspection if you see those signs.",
	},
	{
		question: "How long does a water heater typically last?",
		answer:
			"The U.S. Department of Energy says most storage water heaters last 10 to 15 years, and tankless water heaters can last more than 20 years. Age is only a guide; condition and water quality matter more.",
	},
	{
		question: "What areas do you serve?",
		answer: `We serve ${siteConfig.serviceArea}. Los Gatos and Saratoga are selected foothill addresses, generally west of Highway 101. Las Lomas is selected addresses next to the Santa Cruz County line. Call with the street address if you are unsure.`,
	},
]
