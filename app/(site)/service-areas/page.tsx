import type { Metadata } from "next"
import type { Route } from "next"
import Link from "next/link"

import { AnswerFirst } from "@/components/answer-first"
import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { MapPin } from "@/components/icons"
import { JsonLd } from "@/components/json-ld"
import { ServiceAreasMapLazy } from "@/components/service-areas-map-lazy"
import { TownLookup } from "@/components/town-lookup"
import type { ContentDocument } from "@/lib/content"
import { normalizeConversion } from "@/lib/content-conversion"
import {
	countyCoverageSummary,
	coverageDependsOnAddress,
	isCountywideCoverage,
	locationsByCounty,
	serviceAreaCountyOrder,
	serviceAreaLocations,
	type ServiceAreaCounty,
} from "@/lib/service-areas"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	businessId,
	serviceAreasJsonLd,
	webPageJsonLd,
} from "@/lib/seo"
import { siteConfig } from "@/lib/site"

const description =
	"Map of Wade's coverage across Santa Cruz County, selected Los Gatos and Saratoga foothill addresses, and selected Las Lomas addresses."
const pageHeading = "Plumbing & septic service areas"

export const metadata: Metadata = buildPageMetadata({
	title: "Plumbing & Septic Service Areas",
	description,
	pathname: "/service-areas",
	image: "/images/locations/santa-cruz-redwoods.webp",
})

function countySection(county: ServiceAreaCounty) {
	return {
		county,
		title: `${county}, California`,
		summary: countyCoverageSummary(county),
		locations: locationsByCounty(county),
	}
}

const santaCruz = countySection("Santa Cruz County")
const selectedCounties = serviceAreaCountyOrder
	.filter((county) => !isCountywideCoverage(county))
	.map(countySection)

function TownList({
	locations,
}: {
	locations: ReturnType<typeof locationsByCounty>
}) {
	return (
		<ul className="town-grid mt-6">
			{locations.map((location) => (
				<li key={location.slug}>
					<Link
						prefetch={false}
						className="town-link"
						href={location.href as Route}
					>
						<MapPin
							aria-hidden="true"
							className="text-primary size-4 shrink-0"
						/>
						<span className="min-w-0">{location.name}</span>
					</Link>
				</li>
			))}
		</ul>
	)
}

export default function ServiceAreasPage() {
	const document: ContentDocument = {
		title: "Plumbing & Septic Service Areas",
		description,
		slug: "service-areas",
		content: "",
		conversion: normalizeConversion(null, {
			title: "Plumbing & Septic Service Areas",
			description,
			slug: "service-areas",
			eyebrow: "Local Coverage",
		}),
	}

	return (
		<main id="main-content">
			<ContentHero
				description={description}
				eyebrow="Local coverage"
				image="/images/locations/santa-cruz-redwoods.webp"
				imageAlt="Coastal redwoods in the Santa Cruz County service area"
				title={pageHeading}
				variant="page"
			/>

			<AnswerFirst
				includeSepticNote
				place={siteConfig.serviceArea}
				work="plumbing and septic service"
			/>

			<section className="section-y overflow-x-clip">
				<div className="container-shell section-head-row reveal">
					<div className="section-head max-w-2xl">
						<p className="spec-label">Coverage map</p>
						<h2 className="type-title">
							See where Wade&apos;s{" "}
							<span className="text-primary">serves on the Central Coast</span>
						</h2>
					</div>
					<p className="type-lead max-w-xl">
						Mountain roads, coastal soils, older piping, steep lots, and septic
						regulations change how a job should be diagnosed. Tap the shaded
						area or pick your community below, and call to confirm your address.
					</p>
				</div>

				{/* Full-bleed on mobile; map JS loads only when this shell nears view. */}
				<div className="mt-[var(--space-block)]">
					<ServiceAreasMapLazy />
				</div>
			</section>

			<section className="surface-sunken border-border border-y">
				<div className="container-shell section-y grid grid-cols-1 gap-[var(--space-block)] lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-16">
					<div className="reveal min-w-0">
						<div className="section-head max-w-3xl">
							<p className="spec-label">
								{santaCruz.locations.length} communities
							</p>
							<h2 className="type-title">{santaCruz.title}</h2>
							<p className="type-lead">{santaCruz.summary}</p>
						</div>
						<TownList locations={santaCruz.locations} />
					</div>

					<aside className="reveal flex min-w-0 flex-col gap-[var(--space-grid)] lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
						<TownLookup
							towns={serviceAreaLocations.map(
								({ slug, name, href, county }) => ({
									slug,
									name,
									href,
									county,
									byAddress: coverageDependsOnAddress({ county }),
								}),
							)}
						/>
						{selectedCounties.map((section) => (
							<div
								className="surface-panel panel-inset rounded-lg"
								key={section.county}
							>
								<p className="spec-label">Selected coverage</p>
								<h2 className="type-title mt-3 text-[length:var(--type-card)] sm:text-2xl">
									{section.title}
								</h2>
								<p className="text-muted-foreground mt-3 text-sm leading-relaxed">
									{section.summary}
								</p>
								<TownList locations={section.locations} />
							</div>
						))}
					</aside>
				</div>
			</section>

			<ContactCta
				description="Call with the city, ZIP code, and type of work. A real person will confirm coverage and schedule the right visit."
				title="Not sure if we cover your address?"
			/>
			<JsonLd
				data={[
					webPageJsonLd(document),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: pageHeading, path: "/service-areas" },
					]),
					{
						"@context": "https://schema.org",
						"@type": "Service",
						name: "Plumbing and septic service areas",
						// A reference to the sitewide business node. A typed Plumber
						// here is a second LocalBusiness with no address or phone,
						// which validators report as a markup error.
						provider: { "@id": businessId },
						areaServed: serviceAreasJsonLd(),
					},
				]}
			/>
		</main>
	)
}
