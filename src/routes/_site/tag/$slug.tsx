import { createFileRoute } from "@tanstack/react-router"

import { ArticleArchive } from "@/components/article-archive"
import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"
import { buildPageMetadata } from "@/lib/seo"
import { loadTagArchive } from "@/lib/site-data.functions"

export const Route = createFileRoute("/_site/tag/$slug")({
	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
	}),
	loader: ({ params }) => loadTagArchive({ data: { slug: params.slug } }),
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
