import { Suspense } from "react"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { DefaultFilterableArchive } from "@/components/filterable-archive"
import { GuideDirectory } from "@/components/guide-directory"
import { RelatedContentSectionsWithStats } from "@/components/related-content-with-stats"
import { RequestArchive } from "@/components/request-archive"
import { toArchiveItem } from "@/lib/archive"
import { getCollection, type ContentDocument } from "@/lib/content"
import { rankItemsWithLiveStats } from "@/lib/page-views/live"
import type { RelatedContent } from "@/lib/related-content"

export async function ArticleArchive({
	title,
	description,
	posts,
	related,
}: {
	title: string
	description: string
	posts: ContentDocument[]
	related?: RelatedContent
}) {
	const catalogGuides = await getCollection("posts")
	const items = await rankItemsWithLiveStats(
		posts.map((post) =>
			toArchiveItem(post, `/${post.slug}`, post.category ?? "Expert Tips"),
		),
		"tip",
	)
	const archive = {
		allLabel: title,
		emptyLabel: "No guides in this category.",
		items,
		noun: { singular: "guide", plural: "guides" },
		pageSize: 10,
		showFilters: false,
		variant: "tip" as const,
	}

	return (
		<main id="main-content">
			<ContentHero
				description={description}
				eyebrow={`${posts.length} homeowner guides`}
				image="/images/team/byron-working.webp"
				imageAlt="Wade's field experience"
				indexKind="tip"
				parent={{ href: "/expert-tips", label: "Expert Tips" }}
				title={title}
				variant="index"
			/>
			<GuideDirectory guides={catalogGuides} />
			<Suspense fallback={<DefaultFilterableArchive {...archive} />}>
				<RequestArchive {...archive} />
			</Suspense>
			{related ? (
				<RelatedContentSectionsWithStats
					postsTitle="More related guides"
					related={related}
					servicesTitle="Related services"
				/>
			) : null}
			<ContactCta title="Need professional help?" />
		</main>
	)
}
