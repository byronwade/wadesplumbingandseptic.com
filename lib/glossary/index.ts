import { plumbingTerms } from "@/lib/glossary/plumbing-terms"
import { septicTerms } from "@/lib/glossary/septic-terms"
import type { GlossaryTerm, GlossaryTopic } from "@/lib/glossary/types"

export { glossaryHubs, glossaryIndex } from "@/lib/glossary/hubs"
export {
	glossaryHubPath,
	glossaryTermPath,
	groupTermsByLetter,
} from "@/lib/glossary/paths"

function termsForTopic(topic: GlossaryTopic): GlossaryTerm[] {
	return topic === "plumbing" ? plumbingTerms : septicTerms
}

export async function getGlossaryTerms(topic: GlossaryTopic) {
	return termsForTopic(topic)
}

export async function getGlossaryTerm(topic: GlossaryTopic, slug: string) {
	return termsForTopic(topic).find((term) => term.slug === slug)
}

export async function getGlossaryTermSlugs(topic: GlossaryTopic) {
	const terms = await getGlossaryTerms(topic)
	return terms.map((term) => term.slug)
}

export async function getAllGlossaryEntries() {
	return [
		...plumbingTerms.map((term) => ({ topic: "plumbing" as const, term })),
		...septicTerms.map((term) => ({ topic: "septic" as const, term })),
	]
}
