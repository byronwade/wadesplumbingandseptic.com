import type { Route } from "next"
import Link from "next/link"

export type CatalogNavItem = {
	key: string
	href: Route
	title: string
}

export type CatalogNavSection = {
	slug: string
	label: string
	items: CatalogNavItem[]
}

type CatalogColumns = "three" | "four"

function catalogGridClass(columns: CatalogColumns) {
	switch (columns) {
		case "four":
			return "grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4"
		case "three":
			return "grid grid-cols-1 gap-8 md:grid-cols-3"
		default: {
			const exhaustive: never = columns
			throw new Error(`Unhandled catalog columns: ${exhaustive}`)
		}
	}
}

/**
 * Crawlable full-catalog list used on /services and the Expert Tips archives.
 * Ranked cards paginate; this nav keeps every URL as a real <a href>.
 */
export function CatalogNav({
	ariaLabel,
	title,
	lead,
	sections,
	columns = "three",
}: {
	ariaLabel: string
	title: string
	lead: string
	sections: CatalogNavSection[]
	columns?: CatalogColumns
}) {
	const gridClassName = catalogGridClass(columns)

	return (
		<nav aria-label={ariaLabel} className="container-shell section-y-tight">
			<div className="section-head mb-6 max-w-2xl">
				<p className="spec-label">Full catalog</p>
				<h2 className="type-title">{title}</h2>
				<p className="type-lead">{lead}</p>
			</div>
			<div className={gridClassName}>
				{sections.map((section) => (
					<div key={section.slug}>
						<h3 className="type-subtitle text-[1.0625rem]">{section.label}</h3>
						<ul className="mt-4 space-y-1 text-sm">
							{section.items.map((item) => (
								<li key={item.key}>
									<Link
										prefetch={false}
										className="hover:text-primary inline-flex min-h-6 items-center py-1 underline-offset-4 hover:underline"
										href={item.href}
									>
										{item.title}
									</Link>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</nav>
	)
}
