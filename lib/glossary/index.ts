import "server-only"

import { cacheLife, cacheTag } from "next/cache"

import { plumbingTerms } from "@/lib/glossary/plumbing-terms"
import { septicTerms } from "@/lib/glossary/septic-terms"
import type { GlossaryTerm, GlossaryTopic } from "@/lib/glossary/types"

export { glossaryHubs, glossaryIndex } from "@/lib/glossary/hubs"

function termsForTopic(topic: GlossaryTopic): GlossaryTerm[] {
	return topic === "plumbing" ? plumbingTerms : septicTerms
}

export async function getGlossaryTerms(topic: GlossaryTopic) {
	"use cache"
	cacheTag(`glossary:${topic}`)
	cacheLife("max")
	return termsForTopic(topic)
}

export async function getGlossaryTerm(topic: GlossaryTopic, slug: string) {
	"use cache"
	cacheTag(`glossary:${topic}`, `glossary:${topic}:${slug}`)
	cacheLife("max")
	return termsForTopic(topic).find((term) => term.slug === slug)
}

export async function getGlossaryTermSlugs(topic: GlossaryTopic) {
	const terms = await getGlossaryTerms(topic)
	return terms.map((term) => term.slug)
}

export async function getAllGlossaryEntries() {
	"use cache"
	cacheTag("glossary:plumbing", "glossary:septic")
	cacheLife("max")

	return [
		...plumbingTerms.map((term) => ({ topic: "plumbing" as const, term })),
		...septicTerms.map((term) => ({ topic: "septic" as const, term })),
	]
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

export function glossaryTermPath(topic: GlossaryTopic, slug: string) {
	return `/glossary/${topic}/${slug}`
}

export function glossaryHubPath(topic: GlossaryTopic) {
	return `/glossary/${topic}`
}
