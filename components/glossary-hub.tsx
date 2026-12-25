import type { Route } from "next"
import Link from "next/link"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { GlossaryTermDirectory } from "@/components/glossary-term-directory"
import { JsonLd } from "@/components/json-ld"
import { glossaryHubPath, glossaryTermPath } from "@/lib/glossary/paths"
import {
	glossaryHubCollectionJsonLd,
	withGlossaryTermSetLinks,
} from "@/lib/glossary/schema"
import type {
	GlossaryHub,
	GlossaryTerm,
	GlossaryTopic,
} from "@/lib/glossary/types"
import { breadcrumbJsonLd, definedTermSetJsonLd } from "@/lib/seo"

export function GlossaryTopicHub({
	hub,
	terms,
	otherTopic,
}: {
	hub: GlossaryHub
	terms: GlossaryTerm[]
	otherTopic: { topic: GlossaryTopic; label: string }
}) {
	const hubPath = glossaryHubPath(hub.topic)

	const breadcrumbs = [
		{ name: "Home", path: "/" },
		{ name: "Glossary", path: "/glossary" },
		{ name: hub.title, path: hubPath },
	]

	return (
		<main id="main-content">
			<ContentHero
				breadcrumbs={[
					{ href: "/" as Route, label: "Home" },
					{ href: "/glossary" as Route, label: "Glossary" },
					{ label: hub.title },
				]}
				description={hub.description}
				eyebrow={hub.eyebrow}
				title={hub.title}
				variant="page"
			/>

			<section className="surface-paper section-y">
				<div className="container-shell space-y-[var(--space-block)]">
					<div className="measure-evidence mx-auto space-y-4">
						{hub.intro.map((paragraph) => (
							<p className="type-lead" key={paragraph.slice(0, 48)}>
								{paragraph}
							</p>
						))}
						<p className="type-body text-muted-foreground">
							Looking for the other glossary? Browse the{" "}
							<Link
								className="text-link"
								href={glossaryHubPath(otherTopic.topic) as Route}
								prefetch={false}
							>
								{otherTopic.label}
							</Link>
							.
						</p>
					</div>

					<GlossaryTermDirectory
						terms={terms}
						title={hub.title}
						topic={hub.topic}
					/>
				</div>
			</section>

			<ContactCta
				description="If a term on this page matches something failing at your property, call and we will help you sort out the next practical step."
				title="Need this explained for your home?"
			/>

			<JsonLd
				data={[
					glossaryHubCollectionJsonLd({
						name: hub.metaTitle,
						description: hub.description,
						topic: hub.topic,
						terms: terms.map((term) => ({
							name: term.term,
							path: glossaryTermPath(hub.topic, term.slug),
						})),
					}),
					breadcrumbJsonLd(breadcrumbs),
					withGlossaryTermSetLinks(
						definedTermSetJsonLd({
							name: hub.title,
							description: hub.description,
							url: hubPath,
							terms: terms.map((term) => ({
								name: term.term,
								description: term.shortDefinition,
								url: glossaryTermPath(hub.topic, term.slug),
							})),
						}),
						hub.topic,
					),
				]}
			/>
		</main>
	)
}
