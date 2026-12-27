import { createFileRoute, notFound } from "@tanstack/react-router"

import { ContentPage } from "@/components/content-page"
import { resolvePageOrPost, type ContentDocument } from "@/lib/content"
import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"
import { getLiveViewStats } from "@/lib/page-views/live"
import { getRelatedForPost, getRelatedForTopic } from "@/lib/related-content"
import { buildPageMetadata } from "@/lib/seo"

function splatToSlug(splat: string | undefined) {
	return (splat ?? "").replace(/^\/+|\/+$/g, "")
}

async function getRelatedForDocument(
	document: ContentDocument,
	isPost: boolean,
) {
	if (isPost) return getRelatedForPost(document)
	if (document.slug.startsWith("service-area/")) {
		return getRelatedForTopic(
			{
				label: document.title,
				description: document.description,
				keywords: [
					document.slug.replaceAll("-", " "),
					"plumbing",
					"septic",
					...(document.slug.includes("santa-cruz") ? ["santa cruz"] : []),
				],
				excludeSlugs: [document.slug],
			},
			{ posts: 4, services: 3 },
		)
	}
	return undefined
}

export const Route = createFileRoute("/_site/$")({
	validateSearch: (search: Record<string, unknown>) => ({
		quote: asSearchString(search.quote),
		tips: asSearchString(search.tips),
	}),
	loader: async ({ params }) => {
		const slug = splatToSlug(params._splat)
		const resolved = await resolvePageOrPost(slug)
		if (!resolved) throw notFound()
		const related = await getRelatedForDocument(
			resolved.document,
			resolved.isPost,
		)
		const viewStats = resolved.isPost
			? await getLiveViewStats("tip", resolved.document.slug)
			: undefined
		return { resolved, related, viewStats }
	},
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
