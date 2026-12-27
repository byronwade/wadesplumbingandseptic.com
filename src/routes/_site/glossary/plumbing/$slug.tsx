import { createFileRoute } from "@tanstack/react-router"

import { GlossaryTermPage } from "@/components/glossary-term-page"
import { seoHead } from "@/lib/head"
import { buildPageMetadata } from "@/lib/seo"
import { loadGlossaryTermPage } from "@/lib/site-data.functions"

export const Route = createFileRoute("/_site/glossary/plumbing/$slug")({
	loader: ({ params }) =>
		loadGlossaryTermPage({ data: { topic: "plumbing", slug: params.slug } }),
	head: ({ loaderData }) => {
		if (!loaderData) return {}
		const { term } = loaderData
		return seoHead(
			buildPageMetadata({
				title: `${term.term}: Plumbing Glossary`,
				description: term.shortDefinition,
				pathname: `/glossary/plumbing/${term.slug}`,
				image: "/images/work/precision-valve-installation.webp",
			}),
		)
	},
	component: PlumbingGlossaryTermRoute,
})

function PlumbingGlossaryTermRoute() {
	const { term, relatedTerms, relatedServices } = Route.useLoaderData()
	return (
		<GlossaryTermPage
			relatedServices={relatedServices}
			relatedTerms={relatedTerms}
			term={term}
			topic="plumbing"
		/>
	)
}
