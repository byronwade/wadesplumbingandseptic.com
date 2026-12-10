import type { Route } from "next"

import { CatalogNav } from "@/components/catalog-nav"
import {
	serviceCategories,
	serviceCategorySlugs,
} from "@/lib/service-categories"

type DirectoryService = {
	slug: string
	title: string
	category?: string
}

/**
 * Crawlable full catalog on /services. The ranked archive paginates, so AI
 * crawlers and people who skip filters still get every service in two clicks
 * from home (Home to Services to the service page).
 */
export function ServiceDirectory({
	services,
}: {
	services: DirectoryService[]
}) {
	const grouped = serviceCategorySlugs.map((slug) => {
		const category = serviceCategories[slug]
		return {
			slug,
			label: category.label,
			items: services
				.filter((service) => service.category === category.contentCategory)
				.slice()
				.sort((left, right) => left.title.localeCompare(right.title))
				.map((service) => ({
					key: service.slug,
					href: `/service-offerings/${service.slug}` as Route,
					title: service.title,
				})),
		}
	})
	const listed = new Set(
		grouped.flatMap((group) => group.items.map((item) => item.key)),
	)
	const leftover = services
		.filter((service) => !listed.has(service.slug))
		.slice()
		.sort((left, right) => left.title.localeCompare(right.title))
		.map((service) => ({
			key: service.slug,
			href: `/service-offerings/${service.slug}` as Route,
			title: service.title,
		}))
	const sections = leftover.length
		? [...grouped, { slug: "other", label: "Other", items: leftover }]
		: grouped

	return (
		<CatalogNav
			ariaLabel="Every service"
			lead="All plumbing, commercial, and septic pages, including engineered septic installation with your engineer. Wade's does not pump septic tanks."
			sections={sections}
			title="Every service"
		/>
	)
}
