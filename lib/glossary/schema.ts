import type { GlossaryTopic } from "@/lib/glossary/types"
import {
	absoluteUrl,
	businessId,
	collectionPageJsonLd,
	websiteId,
} from "@/lib/seo"

/**
 * `definedTermSetJsonLd` in lib/seo.ts currently emits no `@id`. Hubs attach
 * this fragment so CollectionPage `hasPart` can point at the same node.
 */
export const GLOSSARY_TERMSET_FRAGMENT = "termset"

export function glossaryTermSetId(topic: GlossaryTopic) {
	return `${absoluteUrl(`/glossary/${topic}`)}#${GLOSSARY_TERMSET_FRAGMENT}`
}

export function glossaryWebPageId(pathname: string) {
	return `${absoluteUrl(pathname)}#webpage`
}

export function withGlossaryTermSetLinks<T extends Record<string, unknown>>(
	node: T,
	topic: GlossaryTopic,
) {
	return {
		...node,
		"@id": glossaryTermSetId(topic),
		isPartOf: { "@id": websiteId },
		about: { "@id": businessId },
		publisher: { "@id": businessId },
	}
}

export function glossaryIndexCollectionJsonLd({
	name,
	description,
	hubs,
}: {
	name: string
	description: string
	hubs: Array<{ topic: GlossaryTopic; name: string }>
}) {
	const url = absoluteUrl("/glossary")
	const items = hubs.map((hub) => ({
		name: hub.name,
		path: `/glossary/${hub.topic}`,
	}))
	return {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		"@id": glossaryWebPageId("/glossary"),
		name,
		description,
		url,
		isPartOf: { "@id": websiteId },
		about: { "@id": businessId },
		publisher: { "@id": businessId },
		mainEntity: collectionPageJsonLd({
			name,
			description,
			pathname: "/glossary",
			items,
		}).mainEntity,
		hasPart: hubs.map((hub) => ({
			"@type": "DefinedTermSet",
			"@id": glossaryTermSetId(hub.topic),
			name: hub.name,
			url: absoluteUrl(`/glossary/${hub.topic}`),
		})),
	}
}

export function glossaryHubCollectionJsonLd({
	name,
	description,
	topic,
	terms,
}: {
	name: string
	description: string
	topic: GlossaryTopic
	terms: Array<{ name: string; path: string }>
}) {
	const pathname = `/glossary/${topic}`
	return {
		...collectionPageJsonLd({
			name,
			description,
			pathname,
			items: terms,
		}),
		"@id": glossaryWebPageId(pathname),
		publisher: { "@id": businessId },
		hasPart: { "@id": glossaryTermSetId(topic) },
	}
}
