import { createFileRoute } from "@tanstack/react-router"

import { ArticleArchive } from "@/components/article-archive"
import { JsonLd } from "@/components/json-ld"
import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"
import { postCategoryArchiveImage } from "@/lib/post-categories"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"
import { loadCategoryArchive } from "@/lib/site-data.functions"

export const Route = createFileRoute("/_site/category/$slug")({
	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
	}),
	loader: ({ params }) => loadCategoryArchive({ data: { slug: params.slug } }),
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
