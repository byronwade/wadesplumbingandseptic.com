import { createFileRoute } from "@tanstack/react-router"

import { ContentPage } from "@/components/content-page"
import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"
import { buildPageMetadata } from "@/lib/seo"
import { loadMarkdownPage } from "@/lib/site-data.functions"

function splatToSlug(splat: string | undefined) {
	return (splat ?? "").replace(/^\/+|\/+$/g, "")
}

export const Route = createFileRoute("/_site/$")({
	validateSearch: (search: Record<string, unknown>) => ({
		quote: asSearchString(search.quote),
		tips: asSearchString(search.tips),
	}),
	loader: ({ params }) =>
		loadMarkdownPage({ data: splatToSlug(params._splat) }),
	head: ({ loaderData }) => {
		if (!loaderData) return {}
		const { resolved } = loaderData
		return seoHead(
			buildPageMetadata({
				title: resolved.document.title,
				description: resolved.document.description,
				pathname: `/${resolved.document.slug}`,
				image: resolved.document.image,
				eyebrow: resolved.isPost
					? (resolved.document.category ?? "Expert Tip")
					: (resolved.document.eyebrow ?? undefined),
				type: resolved.isPost ? "article" : "website",
				noindex: resolved.document.noindex,
			}),
		)
	},
	component: MarkdownPage,
})

function MarkdownPage() {
	const { resolved, related, viewStats } = Route.useLoaderData()
	const searchParams = Route.useSearch()
	return (
		<ContentPage
			document={resolved.document}
			isPost={resolved.isPost}
			related={related}
			searchParams={searchParams}
			viewStats={viewStats}
		/>
	)
}
