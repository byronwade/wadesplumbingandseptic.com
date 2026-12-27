import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { DefaultFilterableArchive } from "@/components/filterable-archive"
import { GuideDirectory } from "@/components/guide-directory"
import { RelatedContentSectionsWithStats } from "@/components/related-content-with-stats"
import { RequestArchive } from "@/components/request-archive"
import { TipsSignupSlot } from "@/components/tips-signup-slot"
import { toArchiveItem } from "@/lib/archive"
import { getCollection, type ContentDocument } from "@/lib/content"
import { rankItemsWithLiveStats } from "@/lib/page-views/live"
import type { RankedArchiveItem } from "@/lib/page-views/ranking"
import type { RelatedContent } from "@/lib/related-content"

export type ArchiveSearch = {
	category?: string | string[]
	page?: string | string[]
	sort?: string | string[]
	tips?: string | string[]
}

export async function loadArticleArchive(posts: ContentDocument[]) {
	const catalogGuides = await getCollection("posts")
	const items = await rankItemsWithLiveStats(
		posts.map((post) =>
			toArchiveItem(post, `/${post.slug}`, post.category ?? "Expert Tips"),
		),
		"tip",
	)
	return { catalogGuides, items }
}

export function ArticleArchive({
	title,
	description,
	pathname,
	posts,
	related,
	searchParams,
	catalogGuides,
	items,
}: {
	title: string
	description: string
	pathname: string
	posts: ContentDocument[]
	related?: RelatedContent
	searchParams?: ArchiveSearch
	catalogGuides: ContentDocument[]
	items: RankedArchiveItem[]
}) {
	const archive = {
		allLabel: title,
		emptyLabel: "No guides in this category.",
		items,
		noun: { singular: "guide", plural: "guides" },
		pageSize: 10,
		pathname,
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
			<GuideDirectory
				guides={catalogGuides.map((guide) => ({
					slug: guide.slug,
					title: guide.title,
					category: guide.category,
					noindex: guide.noindex,
				}))}
			/>
			{searchParams ? (
				<RequestArchive {...archive} searchParams={searchParams} />
			) : (
				<DefaultFilterableArchive {...archive} />
			)}
			{related ? (
				<RelatedContentSectionsWithStats
					postsTitle="More related guides"
					related={related}
					servicesTitle="Related services"
				/>
			) : null}
			<TipsSignupSlot pathname={pathname} searchParams={searchParams} />
			<ContactCta title="Need professional help?" />
		</main>
	)
}
