import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

import { coreServiceSlugs } from "@/lib/public-facts"

export type ListedService = {
	slug: string
	title: string
	description: string
}

const SERVICES_DIR = path.join(process.cwd(), "content/services")

/**
 * Live service pages from committed Markdown. Layout JSON-LD and homepage
 * catalogs read this so a new or retired service cannot drift from schema.
 */
export function listedServicePages(): ListedService[] {
	return fs
		.readdirSync(SERVICES_DIR)
		.filter((name) => name.endsWith(".md"))
		.flatMap((name) => {
			const slug = name.slice(0, -3)
			const { data } = matter(
				fs.readFileSync(path.join(SERVICES_DIR, name), "utf8"),
			)
			if (data.noindex) return []
			return [
				{
					slug,
					title: String(data.title ?? slug).trim(),
					description: String(data.description ?? "")
						.replace(/\s+/g, " ")
						.trim(),
				},
			]
		})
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
