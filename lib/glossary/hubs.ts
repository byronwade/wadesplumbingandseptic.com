import {
	GLOSSARY_PLUMBING_IMAGE_ALT,
	GLOSSARY_SEPTIC_IMAGE_ALT,
} from "@/lib/glossary/image-alts"
import type { GlossaryHub, GlossaryTopic } from "@/lib/glossary/types"

export const glossaryIndex = {
	heading: "Plumbing & Septic Glossary",
	title: "Santa Cruz County Glossary",
	description:
		"Two plain-English glossaries for Santa Cruz County homeowners. Plumbing terms and septic system terms from Wade's licensed local team.",
	image: "/images/work/precision-valve-installation.webp",
} as const

export const glossaryHubs: Record<GlossaryTopic, GlossaryHub> = {
	plumbing: {
		topic: "plumbing",
		title: "Plumbing Glossary",
		metaTitle: "Santa Cruz County Plumbing",
		eyebrow: "Homeowner Reference",
		description:
			"Plain-English plumbing definitions for Santa Cruz County homeowners. Covers drains, sewers, water heaters, fixtures, and water quality.",
		intro: [
			"Plumbing jobs move faster when everyone shares the same vocabulary. This glossary explains the terms Wade's crews use on residential and commercial calls across Santa Cruz County and nearby foothill communities.",
			"Use it before a repair visit, while reading an estimate, or when you want to understand why a drain, water heater, or sewer recommendation matters for an older coastal or hillside home.",
		],
		image: "/images/work/precision-valve-installation.webp",
		imageAlt: GLOSSARY_PLUMBING_IMAGE_ALT,
		updated: "2026-12-22",
	},
	septic: {
		topic: "septic",
		title: "Septic Glossary",
		metaTitle: "Santa Cruz County Septic",
		eyebrow: "System Literacy",
		description:
			"Clear septic system definitions for tanks, drain fields, engineered treatment, alarms, and permitting in Santa Cruz County.",
		intro: [
			"Septic systems have their own language, especially once Santa Cruz County Environmental Health, soil conditions, and engineered treatment enter the conversation.",
			"Wade's installs conventional and engineered septic systems alongside engineers, inspects systems, and repairs drainfields. Wade's does not pump tanks. Use these definitions before an inspection, repair visit, or replacement conversation on a coastal, mountain, or foothill lot.",
		],
		image: "/images/work/engineered-septic-hero.webp",
		imageAlt: GLOSSARY_SEPTIC_IMAGE_ALT,
		updated: "2026-12-22",
	},
}
