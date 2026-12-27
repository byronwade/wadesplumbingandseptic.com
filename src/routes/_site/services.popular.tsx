import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"

export const Route = createFileRoute("/_site/services/popular")({
	head: () => seoHead(metadata),

	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
		quote: asSearchString(search.quote),
	}),
	loader: async () => {
		const ranked = await loadRankedArchiveItems("service", "popular", true)

		return { ranked }
	},
	component: PopularServicesPage,
})

import { ContactCta } from "@/components/contact-cta"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import {
	loadRankedArchiveItems,
	RankedContentArchive,
} from "@/components/ranked-content-archive"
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

export const metadata: PageMetadata = rankedArchiveMetadata({
	title: "Most Popular Plumbing & Septic Services",
	description:
		"Santa Cruz County plumbing and septic services with the most unique page views from homeowners researching Wade's. Quotes are free.",
	pathname: "/services/popular",
	image: "/images/work/commercial-plumbing-installation.webp",
})

function PopularServicesPage() {
	const searchParams = Route.useSearch()
	const { ranked } = Route.useLoaderData()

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
						href={"/services/popular"}
					>
						Most popular
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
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
				allLabel="Most popular services"
				emptyLabel="No services in this category."
				lockedSort
				noun={{ singular: "service", plural: "services" }}
				pageSize={13}
				pathname="/services/popular"
				searchParams={searchParams}
				variant="service"
			/>

			<ContactCta title="Looking for a specific repair?" />
			<JsonLd data={[breadcrumbJsonLd(breadcrumbs)]} />
		</main>
	)
}
