import type { Route } from "next"

import { CatalogNav } from "@/components/catalog-nav"
import {
	catalogSlugForGuide,
	guideCategoryLabel,
	guideCategorySlugs,
} from "@/lib/guide-categories"

type DirectoryGuide = {
	slug: string
	title: string
	category?: string
	noindex?: boolean
}

/**
 * Crawlable full catalog on Expert Tips archives. The ranked list paginates,
 * so AI crawlers and people who skip filters still get every guide as a real
 * anchor in the static HTML.
 */
export function GuideDirectory({ guides }: { guides: DirectoryGuide[] }) {
	const indexable = guides.filter((guide) => !guide.noindex)
	const grouped = guideCategorySlugs.map((slug) => ({
		slug,
		label: guideCategoryLabel(slug),
		items: indexable
			.filter(
				(guide) =>
					catalogSlugForGuide(guide.category ?? "Expert Tips") === slug,
			)
			.slice()
			.sort((left, right) => left.title.localeCompare(right.title))
			.map((guide) => ({
				key: guide.slug,
				href: `/${guide.slug}` as Route,
				title: guide.title,
			})),
	}))
	const listed = new Set(
		grouped.flatMap((group) => group.items.map((item) => item.key)),
	)
	const leftover = indexable
		.filter((guide) => !listed.has(guide.slug))
		.slice()
		.sort((left, right) => left.title.localeCompare(right.title))
		.map((guide) => ({
			key: guide.slug,
			href: `/${guide.slug}` as Route,
			title: guide.title,
		}))
	const sections = [
		...grouped.filter((group) => group.items.length > 0),
		...(leftover.length
			? [{ slug: "other", label: "Other", items: leftover }]
			: []),
	]

	return (
		<CatalogNav
			ariaLabel="Every guide"
			columns="four"
			lead="All plumbing, septic, and DIY homeowner guides, grouped by topic."
			sections={sections}
			title="Every guide"
		/>
	)
}
