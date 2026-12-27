import Link from "@/components/app-link"
import { ArrowRight } from "@/components/icons"

import { ContentCard } from "@/components/content-card"
import type { ArchiveItem } from "@/lib/archive"
import type { RelatedContent } from "@/lib/related-content"

const chipClass = "town-chip surface-panel"

function RelatedGroup({
	title,
	items,
	variant,
	viewAllHref,
	viewAllLabel,
}: {
	title: string
	items: ArchiveItem[]
	variant: "service" | "tip"
	viewAllHref: string
	viewAllLabel: string
}) {
	if (!items.length) return null

	return (
		<div>
			<div className="section-head-row mb-8">
				<div className="section-head">
					<h2 className="type-title">{title}</h2>
				</div>
				<Link
					prefetch={false}
					className="text-primary tap-link gap-2 text-sm font-semibold"
					href={viewAllHref}
				>
					{viewAllLabel}
					<ArrowRight aria-hidden="true" className="size-4" />
				</Link>
			</div>
			<div className="card-rail">
				{items.map((item) => (
					<ContentCard item={item} key={item.slug} variant={variant} />
				))}
			</div>
		</div>
	)
}

export function RelatedContentSections({
	related,
	servicesTitle = "Related services",
	postsTitle = "Related guides",
}: {
	related: RelatedContent
	servicesTitle?: string
	postsTitle?: string
}) {
	if (
		!related.services.length &&
		!related.posts.length &&
		!related.towns.length
	)
		return null

	return (
		<section className="surface-sunken border-border border-y">
			<div className="container-shell section-y space-y-[var(--space-block)]">
				<RelatedGroup
					items={related.services}
					title={servicesTitle}
					variant="service"
					viewAllHref={"/services"}
					viewAllLabel="Browse all services"
				/>
				<RelatedGroup
					items={related.posts}
					title={postsTitle}
					variant="tip"
					viewAllHref={"/expert-tips"}
					viewAllLabel="Browse all guides"
				/>
				{related.towns.length ? (
					<div>
						<div className="section-head-row mb-8">
							<div className="section-head">
								<h2 className="type-title">Towns we serve</h2>
							</div>
							<Link
								prefetch={false}
								className="text-primary tap-link gap-2 text-sm font-semibold"
								href={"/service-areas"}
							>
								Browse all towns
								<ArrowRight aria-hidden="true" className="size-4" />
							</Link>
						</div>
						<ul className="flex flex-wrap gap-[min(0.75rem,12px)]">
							{related.towns.map((item) => (
								<li className="town-chip-wrap" key={item.href}>
									<Link className={chipClass} href={item.href} prefetch={false}>
										{item.title}
									</Link>
								</li>
							))}
						</ul>
					</div>
				) : null}
			</div>
		</section>
	)
}
