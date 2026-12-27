import { createFileRoute, notFound } from "@tanstack/react-router"

import {
	ArticleArchive,
	loadArticleArchive,
} from "@/components/article-archive"
import { JsonLd } from "@/components/json-ld"
import { getCollection, taxonomySlug } from "@/lib/content"
import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"
import {
	postCategoryAliases,
	postCategoryArchiveDescription,
	postCategoryArchiveImage,
	postCategoryArchiveLabel,
	postCategoryArchiveTitle,
} from "@/lib/post-categories"
import { getRelatedForTopic } from "@/lib/related-content"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"

async function postsForCategory(slug: string) {
	const posts = await getCollection("posts")
	const aliasLabels = postCategoryAliases[slug] ?? []

	return posts.filter((post) => {
		const category = post.category ?? "Expert Tips"
		return taxonomySlug(category) === slug || aliasLabels.includes(category)
	})
}

function categoryCopy(slug: string, fallbackLabel: string) {
	const label = postCategoryArchiveLabel(slug, fallbackLabel)
	return {
		label,
		title: postCategoryArchiveTitle(slug, label),
		description: postCategoryArchiveDescription(slug, label),
	}
}

export const Route = createFileRoute("/_site/category/$slug")({
	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
	}),
	loader: async ({ params }) => {
		const posts = await postsForCategory(params.slug)
		if (!posts.length) throw notFound()
		const copy = categoryCopy(params.slug, posts[0]?.category ?? "Expert Tips")
		const [related, archive] = await Promise.all([
			getRelatedForTopic(
				{
					label: copy.label,
					description: copy.description,
					categories: postCategoryAliases[params.slug] ?? [copy.label],
					keywords: [copy.label, params.slug.replaceAll("-", " ")],
					excludeSlugs: posts.map((post) => post.slug),
				},
				{ posts: 3, services: 3 },
			),
			loadArticleArchive(posts),
		])
		return { posts, related, copy, archive }
	},
	head: ({ loaderData, params }) => {
		if (!loaderData) return {}
		return seoHead(
			buildPageMetadata({
				title: loaderData.copy.title,
				description: loaderData.copy.description,
				pathname: `/category/${params.slug}`,
				image: postCategoryArchiveImage,
				eyebrow: "Expert Tips",
			}),
		)
	},
	component: CategoryPage,
})

function CategoryPage() {
	const { posts, related, copy, archive } = Route.useLoaderData()
	const searchParams = Route.useSearch()
	const pathname = `/category/${Route.useParams().slug}`

	return (
		<>
			<ArticleArchive
				catalogGuides={archive.catalogGuides}
				description={copy.description}
				items={archive.items}
				pathname={pathname}
				posts={posts}
				related={related}
				searchParams={searchParams}
				title={copy.title}
			/>
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: copy.title,
						description: copy.description,
						pathname,
						items: posts.map((post) => ({
							name: post.title,
							path: `/${post.slug}`,
						})),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "Expert Tips", path: "/expert-tips" },
						{ name: copy.title, path: pathname },
					]),
				]}
			/>
		</>
	)
}
