import { createFileRoute } from "@tanstack/react-router"

import { GlossaryTopicHub } from "@/components/glossary-hub"
import { getGlossaryTerms, glossaryHubs } from "@/lib/glossary"
import { seoHead } from "@/lib/head"
import { buildPageMetadata } from "@/lib/seo"

export const Route = createFileRoute("/_site/glossary/plumbing/")({
	head: () =>
		seoHead(
			buildPageMetadata({
				title: glossaryHubs.plumbing.metaTitle,
				description: glossaryHubs.plumbing.description,
				pathname: "/glossary/plumbing",
				image: glossaryHubs.plumbing.image,
			}),
		),
	loader: () => getGlossaryTerms("plumbing"),
	component: PlumbingGlossaryPage,
})

function PlumbingGlossaryPage() {
	const terms = Route.useLoaderData()
	return (
		<GlossaryTopicHub
			hub={glossaryHubs.plumbing}
			otherTopic={{ topic: "septic", label: "Septic Glossary" }}
			terms={terms}
		/>
	)
}
