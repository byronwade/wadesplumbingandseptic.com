import type { GlossaryTerm, GlossaryTopic } from "@/lib/glossary/types"

export function glossaryTermPath(topic: GlossaryTopic, slug: string) {
	return `/glossary/${topic}/${slug}`
}

export function glossaryHubPath(topic: GlossaryTopic) {
	return `/glossary/${topic}`
}

/** Group terms by first letter for A to Z hubs. */
export function groupTermsByLetter(terms: GlossaryTerm[]) {
	const groups = new Map<string, GlossaryTerm[]>()

	for (const term of terms) {
		const letter = term.term.charAt(0).toUpperCase()
		const bucket = groups.get(letter) ?? []
		bucket.push(term)
		groups.set(letter, bucket)
	}

	return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))
}
