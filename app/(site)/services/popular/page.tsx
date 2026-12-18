import type { Metadata } from "next"
import type { Route } from "next"
import Link from "next/link"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import { RankedContentArchive } from "@/components/ranked-content-archive"
import { buttonVariants } from "@/components/ui/button-variants"
import {
	breadcrumbJsonLd,
	rankedArchiveBreadcrumbs,
	rankedArchiveMetadata,
	rankedArchiveTitle,
} from "@/lib/seo"
import { cn } from "@/lib/utils"

const archiveTitle = rankedArchiveTitle("services", "popular")
const breadcrumbs = rankedArchiveBreadcrumbs("services", "popular")

export const metadata: Metadata = rankedArchiveMetadata({
	title: "Most Popular Plumbing & Septic Services",
	description:
		"Santa Cruz County plumbing and septic services with the most unique page views from homeowners researching Wade's. Quotes are free.",
	pathname: "/services/popular",
	image: "/images/work/commercial-plumbing-installation.webp",
})

export default async function PopularServicesPage({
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
				description="Ranked by unique visitors. One view per browser, so return visits do not inflate the list."
				eyebrow="Most popular"
				image="/images/work/commercial-plumbing-installation.webp"
				imageAlt="Professional plumbing installation"
				indexKind="service"
				breadcrumbs={heroCrumbsFromTrail(breadcrumbs)}
				title={archiveTitle}
				variant="index"
			/>

			<section className="container-shell pt-[var(--space-block)]">
				<div className="flex flex-wrap gap-2">
					<Link
						prefetch={false}
						className={cn(buttonVariants({ size: "sm" }))}
						href={"/services/popular" as Route}
					>
						Most popular
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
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
				allLabel="Most popular services"
				emptyLabel="No services in this category."
				lockedSort
				noun={{ singular: "service", plural: "services" }}
				pageSize={13}
				pathname="/services/popular"
				searchParams={searchParams}
				sort="popular"
				variant="service"
			/>

			<ContactCta title="Looking for a specific repair?" />
			<JsonLd data={[breadcrumbJsonLd(breadcrumbs)]} />
		</main>
	)
}
