import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"

export const Route = createFileRoute("/_site/compare")({
	head: () => seoHead(metadata),
	loader: () => fetchCollection({ data: "pages" }),
	component: CompareHubPage,
})

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import {
	COMPARE_HUB_PATH,
	compareHub,
	selectCompareGuides,
} from "@/lib/compare-guides"
import { fetchCollection } from "@/lib/site-data.functions"
import { factsPagePath } from "@/lib/public-facts"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"

export const metadata: PageMetadata = buildPageMetadata({
	title: compareHub.title,
	description: compareHub.description,
	pathname: COMPARE_HUB_PATH,
	image: "/images/work/engineered-septic-hero.webp",
	eyebrow: compareHub.eyebrow,
})

function CompareHubPage() {
	const pages = Route.useLoaderData()
	const guides = selectCompareGuides(pages)

	return (
		<main id="main-content">
			<ContentHero
				breadcrumbs={[
					{ label: "Home", href: "/" },
					{ label: compareHub.breadcrumbLabel },
				]}
				description={compareHub.description}
				eyebrow={compareHub.eyebrow}
				image="/images/work/engineered-septic-hero.webp"
				imageAlt="Engineered septic installation on a Santa Cruz County hillside"
				title={compareHub.title}
				variant="index"
			/>

			<section
				aria-labelledby="compare-guides-heading"
				className="surface-paper"
			>
				<div className="container-shell py-[var(--space-section-y)]">
					<div className="section-head scene-reveal max-w-3xl">
						<p className="spec-label">Side by side</p>
						<h2 className="type-title" id="compare-guides-heading">
							{guides.length} comparison guides
						</h2>
						<p className="type-lead">
							These guides help Santa Cruz County homeowners weigh two common
							paths: septic system type, septic repair versus replacement, drain
							clearing, water heater repair or replacement, tank versus
							tankless, heat pump versus gas tankless, copper versus PEX, and
							trenchless versus open trench sewer work. Each page stays inside
							confirmed facts. Quotes are free. Wade&apos;s does not pump tanks.
						</p>
					</div>
					<ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{guides.map((guide) => (
							<li className="scene-reveal" key={guide.slug}>
								<article className="compare-tile">
									<div className="compare-tile-body">
										<p className="spec-label">Compare</p>
										<h3 className="type-title text-lg">
											<Link
												prefetch={false}
												className="text-link"
												href={`/${guide.slug}`}
											>
												{guide.title}
											</Link>
										</h3>
										<p className="text-muted-foreground text-sm leading-relaxed">
											{guide.description}
										</p>
										<p className="mt-auto text-sm">
											<Link
												prefetch={false}
												className="text-link font-semibold"
												href={`/${guide.slug}`}
											>
												Read the guide
											</Link>
										</p>
									</div>
								</article>
							</li>
						))}
					</ul>
					<p className="text-muted-foreground mt-10 max-w-3xl text-sm leading-relaxed">
						Browse{" "}
						<Link
							prefetch={false}
							className="text-link font-semibold"
							href={"/services"}
						>
							all services
						</Link>
						, confirmed{" "}
						<Link
							prefetch={false}
							className="text-link font-semibold"
							href={factsPagePath}
						>
							company facts
						</Link>
						, or{" "}
						<Link
							prefetch={false}
							className="text-link font-semibold"
							href={"/contact"}
						>
							contact Wade&apos;s
						</Link>{" "}
						for a free on-site quote.
					</p>
				</div>
			</section>

			<ContactCta title="Have a plumbing or septic question?" />
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: compareHub.title,
						description: compareHub.description,
						pathname: COMPARE_HUB_PATH,
						items: guides.map((guide) => ({
							name: guide.title,
							path: `/${guide.slug}`,
						})),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: compareHub.breadcrumbLabel, path: COMPARE_HUB_PATH },
					]),
				]}
			/>
		</main>
	)
}
