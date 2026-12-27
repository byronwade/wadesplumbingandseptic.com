import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"

export const Route = createFileRoute("/_site/services/trending")({
	head: () => seoHead(metadata),

	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
		quote: asSearchString(search.quote),
	}),
	loader: async () => {
		const ranked = await loadRankedArchiveItems("service", "trending", true)

		return { ranked }
	},
	component: TrendingServicesPage,
})

import { ContactCta } from "@/components/contact-cta"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import {
	loadRankedArchiveItems,
	RankedContentArchive,
} from "@/components/ranked-content-archive"
import { buttonVariants } from "@/components/ui/button-variants"
import { PAGE_VIEW_TREND_DAYS } from "@/lib/page-views/types"
import {
	breadcrumbJsonLd,
	rankedArchiveBreadcrumbs,
	rankedArchiveMetadata,
	rankedArchiveTitle,
} from "@/lib/seo"
import { cn } from "@/lib/utils"

const archiveTitle = rankedArchiveTitle("services", "trending")
const breadcrumbs = rankedArchiveBreadcrumbs("services", "trending")

export const metadata: PageMetadata = rankedArchiveMetadata({
	title: "Trending Plumbing & Septic Services",
	description:
		"Santa Cruz County plumbing and septic services homeowners are looking up most this week. Quotes are free.",
	pathname: "/services/trending",
	image: "/images/work/commercial-plumbing-installation.webp",
})

function TrendingServicesPage() {
	const searchParams = Route.useSearch()
	const { ranked } = Route.useLoaderData()

	return (
		<main id="main-content">
			<ContentHero
				description={`Ranked by recent reader interest over the last ${PAGE_VIEW_TREND_DAYS} days. Useful when seasonal issues start stacking up.`}
				eyebrow="Trending now"
				image="/images/work/drain-cleaning-equipment.webp"
				imageAlt="Drain cleaning equipment on a job site"
				indexKind="service"
				breadcrumbs={heroCrumbsFromTrail(breadcrumbs)}
				title={archiveTitle}
				variant="index"
			/>

			<section className="container-shell pt-[var(--space-block)]">
				<div className="flex flex-wrap gap-2">
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/services/popular"}
					>
						Most popular
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ size: "sm" }))}
						href={"/services/trending"}
					>
						Trending now
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/services"}
					>
						All services
					</Link>
				</div>
			</section>

			<RankedContentArchive
				items={ranked}
				allLabel="Trending services"
				emptyLabel="No services in this category."
				lockedSort
				noun={{ singular: "service", plural: "services" }}
				pageSize={13}
				pathname="/services/trending"
				searchParams={searchParams}
				variant="service"
			/>

			<ContactCta title="Seeing the same problem at your place?" />
			<JsonLd data={[breadcrumbJsonLd(breadcrumbs)]} />
		</main>
	)
}
