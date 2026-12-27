import serviceListingsJson from "./generated/service-listings.json"

import { coreServiceSlugs } from "@/lib/public-facts"

export type ListedService = {
	slug: string
	title: string
	description: string
}

/**
 * Live service pages from the generated listings index (slug, title,
 * description only). Layout JSON-LD and homepage catalogs read this so a
 * new or retired service cannot drift from schema.
 */
export function listedServicePages(): ListedService[] {
	return serviceListingsJson.map((service) => ({
		slug: service.slug,
		title: String(service.title ?? service.slug).trim(),
		description: String(service.description ?? "")
			.replace(/\s+/g, " ")
			.trim(),
	}))
}

/** Core services first (same order as llms.txt), then the rest by title. */
export function orderedListedServices(
	services: ListedService[] = listedServicePages(),
): ListedService[] {
	const bySlug = new Map(services.map((service) => [service.slug, service]))
	const core = coreServiceSlugs.flatMap((slug) => {
		const service = bySlug.get(slug)
		return service ? [service] : []
	})
	const coreSlugs = new Set(core.map((service) => service.slug))
	const rest = services
		.filter((service) => !coreSlugs.has(service.slug))
		.slice()
		.sort((left, right) => left.title.localeCompare(right.title))
	return [...core, ...rest]
}

export function listedServicePath(slug: string) {
	return `/service-offerings/${slug}`
}
