import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"

export const Route = createFileRoute("/_site/expert-tips_/popular")({
	head: () => seoHead(metadata),

	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
		quote: asSearchString(search.quote),
	}),
	loader: () => loadRankedTipsArchive({ data: { sort: "popular" } }),
	component: PopularTipsPage,
})

import { ContactCta } from "@/components/contact-cta"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { GuideDirectory } from "@/components/guide-directory"
import { JsonLd } from "@/components/json-ld"
import { RankedContentArchive } from "@/components/ranked-content-archive"
import { TipsSignupSlot } from "@/components/tips-signup-slot"
import { buttonVariants } from "@/components/ui/button-variants"
import { loadRankedTipsArchive } from "@/lib/site-data.functions"
import {
	breadcrumbJsonLd,
	rankedArchiveBreadcrumbs,
	rankedArchiveMetadata,
	rankedArchiveTitle,
} from "@/lib/seo"
import { cn } from "@/lib/utils"

const archiveTitle = rankedArchiveTitle("tips", "popular")
const breadcrumbs = rankedArchiveBreadcrumbs("tips", "popular")

export const metadata: PageMetadata = rankedArchiveMetadata({
	title: "Most Popular Expert Tips",
	description:
		"Santa Cruz County homeowner guides with the most unique readers from Wade's plumbing and septic library. Quotes are free.",
	pathname: "/expert-tips/popular",
	image: "/images/team/byron-working.webp",
})

function PopularTipsPage() {
	const searchParams = Route.useSearch()
	const { ranked, guides } = Route.useLoaderData()

	return (
		<main id="main-content">
			<ContentHero
				description="Ranked by unique readers. Each browser counts once, so the list reflects real interest rather than refresh spam."
				eyebrow="Most popular"
				image="/images/team/byron-working.webp"
				imageAlt="Professional plumbing maintenance"
				indexKind="tip"
				breadcrumbs={heroCrumbsFromTrail(breadcrumbs)}
				title={archiveTitle}
				variant="index"
			/>

			<section className="container-shell pt-[var(--space-block)]">
				<div className="flex flex-wrap gap-2">
					<Link
						prefetch={false}
						className={cn(buttonVariants({ size: "sm" }))}
						href={"/expert-tips/popular"}
					>
						Most popular
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/expert-tips/trending"}
					>
						Trending now
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/expert-tips"}
					>
						All guides
					</Link>
				</div>
			</section>

			<GuideDirectory
				guides={guides.map((guide) => ({
					slug: guide.slug,
					title: guide.title,
					category: guide.category,
					noindex: guide.noindex,
				}))}
			/>

			<RankedContentArchive
				items={ranked}
				allLabel="Most popular guides"
				emptyLabel="No guides in this category."
				lockedSort
				noun={{ singular: "guide", plural: "guides" }}
				pageSize={10}
				pathname="/expert-tips/popular"
				searchParams={searchParams}
				variant="tip"
			/>

			<TipsSignupSlot
				pathname="/expert-tips/popular"
				searchParams={searchParams}
			/>
			<ContactCta title="Have a plumbing or septic question?" />
			<JsonLd data={[breadcrumbJsonLd(breadcrumbs)]} />
		</main>
	)
}
