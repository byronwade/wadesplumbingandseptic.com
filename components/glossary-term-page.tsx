import type { Route } from "next"
import Link from "next/link"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import { ProtectedPhoneText } from "@/components/protected-contact"
import { glossaryHubPath, glossaryTermPath } from "@/lib/glossary/paths"
import { glossaryTermImageAlt } from "@/lib/glossary/image-alts"
import type { GlossaryTerm, GlossaryTopic } from "@/lib/glossary/types"
import {
	glossaryWalkthroughsFor,
	isLeaksAndLogicArticlePath,
} from "@/lib/glossary/walkthroughs"
import { leaksAndLogicEpisodePath } from "@/lib/leaks-and-logic"
import {
	absoluteUrl,
	breadcrumbJsonLd,
	businessId,
	definedTermJsonLd,
	websiteId,
} from "@/lib/seo"

function paragraphs(text: string) {
	return text
		.split(/\n\n+/)
		.map((part) => part.trim())
		.filter(Boolean)
}

export function GlossaryTermPage({
	topic,
	term,
	relatedTerms,
	relatedServices,
}: {
	topic: GlossaryTopic
	term: GlossaryTerm
	relatedTerms: GlossaryTerm[]
	relatedServices: Array<{ slug: string; title: string }>
}) {
	const hubPath = glossaryHubPath(topic)
	const hubLabel =
		topic === "plumbing" ? "Plumbing Glossary" : "Septic Glossary"
	const termPath = glossaryTermPath(topic, term.slug)
	const otherTopic: GlossaryTopic = topic === "plumbing" ? "septic" : "plumbing"

	const breadcrumbs = [
		{ name: "Home", path: "/" },
		{ name: "Glossary", path: "/glossary" },
		{ name: hubLabel, path: hubPath },
		{ name: term.term, path: termPath },
	]
	const walkthroughs = glossaryWalkthroughsFor(topic, term.slug)
	const extraGuides = (term.relatedGuides ?? []).filter(
		(guide) => !isLeaksAndLogicArticlePath(guide.href),
	)

	return (
		<main id="main-content">
			<ContentHero
				breadcrumbs={[
					{ href: "/" as Route, label: "Home" },
					{ href: "/glossary" as Route, label: "Glossary" },
					{ href: hubPath as Route, label: hubLabel },
					{ label: term.term },
				]}
				description={term.shortDefinition}
				eyebrow={hubLabel}
				image={
					topic === "plumbing"
						? "/images/work/precision-valve-installation.webp"
						: "/images/work/engineered-septic-hero.webp"
				}
				imageAlt={glossaryTermImageAlt(topic, term.term)}
				title={term.term}
				variant="article"
			/>

			<article className="surface-paper article-wide-shell section-y">
				<div className="measure-evidence mx-auto space-y-8">
					<section
						aria-labelledby="definition-heading"
						className="definition-callout space-y-3"
					>
						<p className="spec-label" id="definition-heading">
							Definition
						</p>
						<p className="type-lead text-foreground">{term.shortDefinition}</p>
						{term.alsoKnownAs?.length ? (
							<p className="type-meta text-muted-foreground font-semibold">
								Also called: {term.alsoKnownAs.join(", ")}
							</p>
						) : null}
					</section>

					<section aria-labelledby="meaning-heading" className="space-y-4">
						<h2 className="type-title" id="meaning-heading">
							What it means
						</h2>
						{paragraphs(term.definition).map((paragraph) => (
							<p className="type-body" key={paragraph.slice(0, 40)}>
								{paragraph}
							</p>
						))}
						{extraGuides.map((guide) => (
							<p className="type-body" key={guide.href}>
								{guide.lead}{" "}
								<Link
									className="text-link"
									href={guide.href as Route}
									prefetch={false}
								>
									{guide.title}
								</Link>
								.
							</p>
						))}
					</section>

					<section aria-labelledby="local-heading" className="space-y-4">
						<h2 className="type-title" id="local-heading">
							Why it matters in Santa Cruz County
						</h2>
						<p className="type-body">{term.localContext}</p>
					</section>

					<section
						aria-labelledby="tip-heading"
						className="definition-callout space-y-2"
					>
						<h2 className="type-card-title" id="tip-heading">
							Homeowner tip
						</h2>
						<p className="type-body">{term.homeownerTip}</p>
					</section>

					{walkthroughs.length ? (
						<section
							aria-labelledby="walkthrough-heading"
							className="border-border rounded-lg border p-5 px-[min(1.25rem,20px)]"
						>
							<h2 className="type-card-title mb-2" id="walkthrough-heading">
								{walkthroughs.length === 1
									? "Watch the Leaks & Logic walkthrough"
									: "Related Leaks & Logic walkthroughs"}
							</h2>
							<ul className="space-y-3">
								{walkthroughs.map((episode) => (
									<li key={episode.slug}>
										<p className="type-body">
											<Link
												className="text-link font-semibold"
												href={leaksAndLogicEpisodePath(episode.slug) as Route}
												prefetch={false}
											>
												{episode.articleTitle}
											</Link>
											. {episode.summary}
										</p>
									</li>
								))}
							</ul>
						</section>
					) : null}

					{relatedServices.length ? (
						<section aria-labelledby="services-heading" className="space-y-4">
							<h2 className="type-title" id="services-heading">
								Related Wade&apos;s services
							</h2>
							<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								{relatedServices.map((service) => (
									<li key={service.slug}>
										<Link
											className="related-link-card"
											href={`/service-offerings/${service.slug}` as Route}
											prefetch={false}
										>
											{service.title}
										</Link>
									</li>
								))}
							</ul>
						</section>
					) : null}

					{relatedTerms.length ? (
						<section
							aria-labelledby="related-terms-heading"
							className="space-y-4"
						>
							<h2 className="type-title" id="related-terms-heading">
								Related glossary terms
							</h2>
							<ul className="flex flex-wrap gap-2">
								{relatedTerms.map((related) => (
									<li key={related.slug}>
										<Link
											className="term-link"
											href={glossaryTermPath(topic, related.slug) as Route}
											prefetch={false}
										>
											{related.term}
										</Link>
									</li>
								))}
							</ul>
						</section>
					) : null}

					<p className="type-body text-muted-foreground">
						Also explore the{" "}
						<Link
							className="text-link"
							href={glossaryHubPath(otherTopic) as Route}
							prefetch={false}
						>
							{otherTopic === "plumbing"
								? "Plumbing Glossary"
								: "Septic Glossary"}
						</Link>{" "}
						or call <ProtectedPhoneText className="text-link" /> with questions
						about your property.
					</p>
				</div>
			</article>

			<ContactCta
				description="If a term on this page matches something failing at your property, call and we will help you sort out the next practical step."
				title="Need this explained for your home?"
			/>

			<JsonLd
				data={[
					definedTermJsonLd({
						name: term.term,
						description: term.shortDefinition,
						url: termPath,
						inDefinedTermSet: hubPath,
					}),
					{
						"@context": "https://schema.org",
						"@type": "WebPage",
						name: `${term.term}: ${hubLabel}`,
						description: term.shortDefinition,
						url: absoluteUrl(termPath),
						isPartOf: { "@id": websiteId },
						about: { "@id": businessId },
						mainEntity: {
							"@type": "DefinedTerm",
							name: term.term,
							description: term.shortDefinition,
							url: absoluteUrl(termPath),
						},
					},
					breadcrumbJsonLd(breadcrumbs),
				]}
			/>
		</main>
	)
}
