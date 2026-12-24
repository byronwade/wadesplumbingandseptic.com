import type { Metadata } from "next"
import type { Route } from "next"
import Link from "next/link"

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import {
	COMPARE_HUB_PATH,
	compareHub,
	selectCompareGuides,
} from "@/lib/compare-guides"
import { getCollection } from "@/lib/content"
import { factsPagePath } from "@/lib/public-facts"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
	title: compareHub.title,
	description: compareHub.description,
	pathname: COMPARE_HUB_PATH,
	image: "/images/work/engineered-septic-hero.webp",
	eyebrow: compareHub.eyebrow,
})

export default async function CompareHubPage() {
	const guides = selectCompareGuides(await getCollection("pages"))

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
				className="container-shell py-[var(--space-section-y)]"
			>
				<h2 className="type-title" id="compare-guides-heading">
					{guides.length} comparison guides
				</h2>
				<p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed">
					These guides help Santa Cruz County homeowners weigh two common paths:
					septic system type, drain clearing, water heater repair or
					replacement, tank versus tankless, copper versus PEX, and trenchless
					versus open trench sewer work. Each page stays inside confirmed facts.
					Quotes are free. Wade&apos;s does not pump tanks.
				</p>
				<ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{guides.map((guide) => (
						<li key={guide.slug}>
							<article className="surface-panel flex h-full min-w-0 flex-col overflow-hidden">
								<div className="flex min-w-0 flex-1 flex-col gap-3 p-[min(1.25rem,20px)]">
									<h3 className="type-title text-lg">
										<Link
											prefetch={false}
											className="text-link"
											href={`/${guide.slug}` as Route}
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
											href={`/${guide.slug}` as Route}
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
						href={"/services" as Route}
					>
						all services
					</Link>
					, confirmed{" "}
					<Link
						prefetch={false}
						className="text-link font-semibold"
						href={factsPagePath as Route}
					>
						company facts
					</Link>
					, or{" "}
					<Link
						prefetch={false}
						className="text-link font-semibold"
						href={"/contact" as Route}
					>
						contact Wade&apos;s
					</Link>{" "}
					for a free on-site quote.
				</p>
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
