import { createFileRoute, notFound } from "@tanstack/react-router"

import { GlossaryTermPage } from "@/components/glossary-term-page"
import { getDocument } from "@/lib/content"
import { getGlossaryTerm, getGlossaryTerms } from "@/lib/glossary"
import { seoHead } from "@/lib/head"
import { buildPageMetadata } from "@/lib/seo"

export const Route = createFileRoute("/_site/glossary/septic/$slug")({
	loader: async ({ params }) => {
		const [term, allTerms] = await Promise.all([
			getGlossaryTerm("septic", params.slug),
			getGlossaryTerms("septic"),
		])
		if (!term) throw notFound()
		const relatedTerms = term.relatedTermSlugs
			.map((relatedSlug) => allTerms.find((item) => item.slug === relatedSlug))
			.filter((item): item is NonNullable<typeof item> => Boolean(item))
		const relatedServices = (
			await Promise.all(
				term.relatedServiceSlugs.map(async (serviceSlug) => {
					const service = await getDocument("services", serviceSlug)
					return service ? { slug: service.slug, title: service.title } : null
				}),
			)
		).filter((item): item is NonNullable<typeof item> => Boolean(item))
		return { term, relatedTerms, relatedServices }
	},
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
