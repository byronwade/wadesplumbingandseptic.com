import { createFileRoute } from "@tanstack/react-router"

import { GlossaryTermPage } from "@/components/glossary-term-page"
import { seoHead } from "@/lib/head"
import { buildPageMetadata } from "@/lib/seo"
import { loadGlossaryTermPage } from "@/lib/site-data.functions"

export const Route = createFileRoute("/_site/glossary/septic/$slug")({
	loader: ({ params }) =>
		loadGlossaryTermPage({ data: { topic: "septic", slug: params.slug } }),
	head: ({ loaderData }) => {
		if (!loaderData) return {}
		const { term } = loaderData
		return seoHead(
			buildPageMetadata({
				title: `${term.term}: Septic Glossary`,
				description: term.shortDefinition,
				pathname: `/glossary/septic/${term.slug}`,
				image: "/images/work/engineered-septic-hero.webp",
			}),
		)
	},
	component: SepticGlossaryTermRoute,
})

function SepticGlossaryTermRoute() {
	const { term, relatedTerms, relatedServices } = Route.useLoaderData()
	return (
		<GlossaryTermPage
			relatedServices={relatedServices}
			relatedTerms={relatedTerms}
			term={term}
			topic="septic"
		/>
	)
}
