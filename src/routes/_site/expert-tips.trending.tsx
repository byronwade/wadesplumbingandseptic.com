import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"

export const Route = createFileRoute("/_site/expert-tips/trending")({
	head: () => seoHead(metadata),

	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
		quote: asSearchString(search.quote),
	}),
	loader: async () => {
		const ranked = await loadRankedArchiveItems("tip", "trending", true)
		const guides = await getCollection("posts")
		return { ranked, guides }
	},
	component: TrendingTipsPage,
})

import { ContactCta } from "@/components/contact-cta"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { GuideDirectory } from "@/components/guide-directory"
import { JsonLd } from "@/components/json-ld"
import {
	loadRankedArchiveItems,
	RankedContentArchive,
} from "@/components/ranked-content-archive"
import { TipsSignupSlot } from "@/components/tips-signup-slot"
import { buttonVariants } from "@/components/ui/button-variants"
import { getCollection } from "@/lib/content"
import { PAGE_VIEW_TREND_DAYS } from "@/lib/page-views/types"
import {
	breadcrumbJsonLd,
	rankedArchiveBreadcrumbs,
	rankedArchiveMetadata,
	rankedArchiveTitle,
} from "@/lib/seo"
import { cn } from "@/lib/utils"

const archiveTitle = rankedArchiveTitle("tips", "trending")
const breadcrumbs = rankedArchiveBreadcrumbs("tips", "trending")

export const metadata: PageMetadata = rankedArchiveMetadata({
	title: "Trending Expert Tips",
	description:
		"Santa Cruz County plumbing and septic guides homeowners are reading most this week. Quotes are free.",
	pathname: "/expert-tips/trending",
	image: "/images/team/byron-working.webp",
})

function TrendingTipsPage() {
	const searchParams = Route.useSearch()
	const { ranked, guides } = Route.useLoaderData()

	return (
		<main id="main-content">
			<ContentHero
				description={`Ranked by unique readers in the last ${PAGE_VIEW_TREND_DAYS} days. A fast way to see what neighbors are researching this week.`}
				eyebrow="Trending now"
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
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/expert-tips/popular"}
					>
						Most popular
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ size: "sm" }))}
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
				allLabel="Trending guides"
				emptyLabel="No guides in this category."
				lockedSort
				noun={{ singular: "guide", plural: "guides" }}
				pageSize={10}
				pathname="/expert-tips/trending"
				searchParams={searchParams}
				variant="tip"
			/>

			<TipsSignupSlot
				pathname="/expert-tips/trending"
				searchParams={searchParams}
			/>
			<ContactCta title="Have a plumbing or septic question?" />
			<JsonLd data={[breadcrumbJsonLd(breadcrumbs)]} />
		</main>
	)
}
