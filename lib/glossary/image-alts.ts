import type { GlossaryTopic } from "@/lib/glossary/types"

/** Precision-valve-installation.webp on the glossary index and plumbing hub. */
export const GLOSSARY_PLUMBING_IMAGE_ALT =
	"Precision valve installation on a Santa Cruz County plumbing job"

/** Engineered-septic-hero.webp on the septic glossary hub. */
export const GLOSSARY_SEPTIC_IMAGE_ALT =
	"Engineered septic installation on a Santa Cruz County hillside"

export const GLOSSARY_INDEX_IMAGE_ALT = GLOSSARY_PLUMBING_IMAGE_ALT

export function glossaryTermImageAlt(topic: GlossaryTopic, term: string) {
	switch (topic) {
		case "plumbing":
			return `${GLOSSARY_PLUMBING_IMAGE_ALT}, illustrating ${term}`
		case "septic":
			return `${GLOSSARY_SEPTIC_IMAGE_ALT}, illustrating ${term}`
		default: {
			const exhaustive: never = topic
			return exhaustive
		}
	}
}
