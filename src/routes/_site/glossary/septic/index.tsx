import { createFileRoute } from "@tanstack/react-router"

import { GlossaryTopicHub } from "@/components/glossary-hub"
import { getGlossaryTerms, glossaryHubs } from "@/lib/glossary"
import { seoHead } from "@/lib/head"
import { buildPageMetadata } from "@/lib/seo"

export const Route = createFileRoute("/_site/glossary/septic/")({
	head: () =>
		seoHead(
			buildPageMetadata({
				title: glossaryHubs.septic.metaTitle,
				description: glossaryHubs.septic.description,
				pathname: "/glossary/septic",
				image: glossaryHubs.septic.image,
			}),
		),
	loader: () => getGlossaryTerms("septic"),
	component: SepticGlossaryPage,
})

function SepticGlossaryPage() {
	const terms = Route.useLoaderData()
	return (
		<GlossaryTopicHub
			hub={glossaryHubs.septic}
			otherTopic={{ topic: "plumbing", label: "Plumbing Glossary" }}
			terms={terms}
		/>
	)
}
