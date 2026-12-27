import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"

export const Route = createFileRoute("/_site/glossary/")({
	head: () => seoHead(metadata),
	loader: async () => {
		const [plumbing, septic] = await Promise.all([
			getGlossaryTerms("plumbing"),
			getGlossaryTerms("septic"),
		])
		return { plumbing, septic }
	},
	component: GlossaryIndexPage,
})

import { ArrowRight } from "@/components/icons"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import { LocalImage } from "@/components/local-image"
import { buttonVariants } from "@/components/ui/button-variants"
import {
	getGlossaryTerms,
	glossaryHubPath,
	glossaryHubs,
	glossaryIndex,
	glossaryTermPath,
} from "@/lib/glossary"
import { GLOSSARY_INDEX_IMAGE_ALT } from "@/lib/glossary/image-alts"
import { glossaryIndexCollectionJsonLd } from "@/lib/glossary/schema"
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"
import { cn } from "@/lib/utils"

const pageHeading = glossaryIndex.heading

export const metadata: PageMetadata = buildPageMetadata({
	title: glossaryIndex.title,
	description: glossaryIndex.description,
	pathname: "/glossary",
	image: glossaryIndex.image,
})

function GlossaryIndexBody() {
	const { plumbing, septic } = Route.useLoaderData()

	const hubs = [
		{
			...glossaryHubs.plumbing,
			terms: plumbing,
			href: glossaryHubPath("plumbing"),
		},
		{
			...glossaryHubs.septic,
			terms: septic,
			href: glossaryHubPath("septic"),
		},
	]

	return (
		<>
			<section className="surface-paper section-y">
				<div className="container-shell band-split">
					<div className="band-split-head reveal">
						<p className="spec-label">How to use it</p>
					</div>
					<div className="measure-evidence reveal min-w-0 space-y-4">
						<p className="type-lead">
							Whether you are reading an estimate, preparing for a repair visit,
							or trying to understand a septic inspection report, clear
							definitions help you make better decisions for your Santa Cruz
							County home or business.
						</p>
						<p className="type-body text-muted-foreground">
							Wade&apos;s Plumbing &amp; Septic built these glossaries from the
							language our crews use every week on coastal, hillside, and
							foothill jobs.
						</p>
					</div>
				</div>
			</section>

			<section className="surface-sand border-border section-y border-y">
				<ul className="container-shell grid grid-cols-1 gap-[var(--space-grid)] md:grid-cols-2">
					{hubs.map((hub) => (
						<li
							className="explore-tile reveal bg-card flex min-w-0 flex-col overflow-hidden rounded-lg [overflow-wrap:anywhere]"
							key={hub.topic}
						>
							<div className="bg-muted relative aspect-[16/7]">
								<LocalImage
									alt={hub.imageAlt}
									className="object-cover"
									fill
									preferNarrow
									src={hub.image}
								/>
							</div>
							<div className="flex flex-1 flex-col gap-4 p-6 px-[min(1.5rem,24px)]">
								<p className="spec-label">{hub.eyebrow}</p>
								<h2 className="type-title">
									<Link
										prefetch={false}
										className="hover:text-primary transition-colors"
										href={hub.href}
									>
										{hub.title}
									</Link>
								</h2>
								<p className="type-body text-muted-foreground">
									{hub.description}
								</p>
								<ul
									aria-label={`Sample ${hub.topic} terms`}
									className="flex flex-wrap gap-2"
								>
									{hub.terms.slice(0, 8).map((term) => (
										<li key={term.slug}>
											<Link
												prefetch={false}
												className="term-link"
												href={glossaryTermPath(hub.topic, term.slug)}
											>
												{term.term}
											</Link>
										</li>
									))}
								</ul>
								<Link
									prefetch={false}
									className={cn(
										buttonVariants({ variant: "outline", wrap: true }),
										"mt-auto w-full sm:w-auto sm:self-start",
									)}
									href={hub.href}
								>
									Browse all {hub.terms.length} terms A to Z
									<ArrowRight aria-hidden="true" />
								</Link>
							</div>
						</li>
					))}
				</ul>
			</section>
		</>
	)
}

function GlossaryIndexPage() {
	return (
		<main id="main-content">
			<ContentHero
				breadcrumbs={[{ href: "/", label: "Home" }, { label: pageHeading }]}
				description="Plain-English plumbing and septic definitions written for Santa Cruz County homeowners and property managers."
				eyebrow="Reference"
				image={glossaryIndex.image}
				imageAlt={GLOSSARY_INDEX_IMAGE_ALT}
				title={pageHeading}
				variant="page"
			/>
			<GlossaryIndexBody />
			<ContactCta
				description="If a definition still leaves you unsure what is happening at your property, call and ask. We will explain the next step in plain English."
				title="Still sorting through the jargon?"
			/>
			<JsonLd
				data={[
					glossaryIndexCollectionJsonLd({
						name: glossaryIndex.title,
						description: glossaryIndex.description,
						hubs: [
							{
								topic: "plumbing",
								name: glossaryHubs.plumbing.title,
							},
							{
								topic: "septic",
								name: glossaryHubs.septic.title,
							},
						],
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: pageHeading, path: "/glossary" },
					]),
				]}
			/>
		</main>
	)
}
