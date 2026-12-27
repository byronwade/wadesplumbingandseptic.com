import { createFileRoute, notFound } from "@tanstack/react-router"

import {
	ArticleArchive,
	loadArticleArchive,
} from "@/components/article-archive"
import { getCollection, taxonomySlug } from "@/lib/content"
import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"
import { getRelatedForTopic } from "@/lib/related-content"
import { buildPageMetadata } from "@/lib/seo"

async function postsForTag(slug: string) {
	const posts = await getCollection("posts")
	return posts.filter((post) =>
		post.tags?.some((tag) => taxonomySlug(tag) === slug),
	)
}

function labelForTag(
	slug: string,
	matched: Awaited<ReturnType<typeof postsForTag>>,
) {
	return (
		matched[0]?.tags?.find((tag) => taxonomySlug(tag) === slug) ??
		slug.replaceAll("-", " ")
	)
}

export const Route = createFileRoute("/_site/tag/$slug")({
	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
	}),
	loader: async ({ params }) => {
		const matched = await postsForTag(params.slug)
		if (!matched.length) throw notFound()
		const label = labelForTag(params.slug, matched)
		const [related, archive] = await Promise.all([
			getRelatedForTopic(
				{
					label,
					description: `Helpful Wade's articles filed under ${label}.`,
					tags: [label],
					keywords: [label, params.slug.replaceAll("-", " ")],
					excludeSlugs: matched.map((post) => post.slug),
				},
				{ posts: 3, services: 3 },
			),
			loadArticleArchive(matched),
		])
		return { matched, label, related, archive }
	},
	head: ({ loaderData, params }) => {
		if (!loaderData) return {}
		return seoHead({
			...buildPageMetadata({
				title: `${loaderData.label} Guides`,
				description: `Santa Cruz County plumbing and septic articles about ${loaderData.label}, written for local homeowners. Quotes are free.`,
				pathname: `/tag/${params.slug}`,
			}),
			robots: { index: false, follow: true },
		})
	},
	component: TagPage,
})

function TagPage() {
	const { matched, label, related, archive } = Route.useLoaderData()
	const searchParams = Route.useSearch()
	const slug = Route.useParams().slug

	return (
		<ArticleArchive
			catalogGuides={archive.catalogGuides}
			description={`Helpful Wade's articles filed under ${label}.`}
			items={archive.items}
			pathname={`/tag/${slug}`}
			posts={matched}
			related={related}
			searchParams={searchParams}
			title={label}
		/>
	)
}
