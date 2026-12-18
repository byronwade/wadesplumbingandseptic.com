import type { Metadata } from "next"
import type { Route } from "next"
import Link from "next/link"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import { RankedContentArchive } from "@/components/ranked-content-archive"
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

export const metadata: Metadata = rankedArchiveMetadata({
	title: "Trending Plumbing & Septic Services",
	description:
		"Santa Cruz County plumbing and septic services gaining the most unique interest this week from local homeowners. Quotes are free.",
	pathname: "/services/trending",
	image: "/images/work/commercial-plumbing-installation.webp",
})

export default async function TrendingServicesPage({
	searchParams,
}: {
	searchParams: Promise<{
		category?: string | string[]
		page?: string | string[]
		sort?: string | string[]
	}>
}) {
	return (
		<main id="main-content">
			<ContentHero
				description={`Ranked by unique viewers in the last ${PAGE_VIEW_TREND_DAYS} days. Useful when seasonal issues start stacking up.`}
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
						href={"/services/popular" as Route}
					>
						Most popular
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ size: "sm" }))}
						href={"/services/trending" as Route}
					>
						Trending now
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/services" as Route}
					>
						All services
					</Link>
				</div>
			</section>

			<RankedContentArchive
				allLabel="Trending services"
				emptyLabel="No services in this category."
				lockedSort
				noun={{ singular: "service", plural: "services" }}
				pageSize={13}
				pathname="/services/trending"
				searchParams={searchParams}
				sort="trending"
				variant="service"
			/>

			<ContactCta title="Seeing the same problem at your place?" />
			<JsonLd data={[breadcrumbJsonLd(breadcrumbs)]} />
		</main>
	)
}
