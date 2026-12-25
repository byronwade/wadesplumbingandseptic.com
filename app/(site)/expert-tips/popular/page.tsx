import type { Metadata } from "next"
import type { Route } from "next"
import Link from "next/link"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { GuideDirectory } from "@/components/guide-directory"
import { JsonLd } from "@/components/json-ld"
import { RankedContentArchive } from "@/components/ranked-content-archive"
import { TipsSignupSlot } from "@/components/tips-signup-slot"
import { buttonVariants } from "@/components/ui/button-variants"
import { getCollection } from "@/lib/content"
import {
	breadcrumbJsonLd,
	rankedArchiveBreadcrumbs,
	rankedArchiveMetadata,
	rankedArchiveTitle,
} from "@/lib/seo"
import { cn } from "@/lib/utils"

const archiveTitle = rankedArchiveTitle("tips", "popular")
const breadcrumbs = rankedArchiveBreadcrumbs("tips", "popular")

export const metadata: Metadata = rankedArchiveMetadata({
	title: "Most Popular Expert Tips",
	description:
		"Santa Cruz County homeowner guides with the most unique readers from Wade's plumbing and septic library. Quotes are free.",
	pathname: "/expert-tips/popular",
	image: "/images/team/byron-working.webp",
})

export default async function PopularTipsPage({
	searchParams,
}: {
	searchParams: Promise<{
		category?: string | string[]
		page?: string | string[]
		sort?: string | string[]
		tips?: string | string[]
	}>
}) {
	const guides = await getCollection("posts")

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
						href={"/expert-tips/popular" as Route}
					>
						Most popular
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/expert-tips/trending" as Route}
					>
						Trending now
					</Link>
					<Link
						prefetch={false}
						className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
						href={"/expert-tips" as Route}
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
				allLabel="Most popular guides"
				emptyLabel="No guides in this category."
				lockedSort
				noun={{ singular: "guide", plural: "guides" }}
				pageSize={10}
				pathname="/expert-tips/popular"
				searchParams={searchParams}
				sort="popular"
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
