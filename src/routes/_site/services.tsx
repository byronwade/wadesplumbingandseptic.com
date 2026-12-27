import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"
import { ArrowRight } from "@/components/icons"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"

export const Route = createFileRoute("/_site/services")({
	head: () => seoHead(metadata),
	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
	}),
	loader: async () => {
		const services = await getCollection("services")
		const ranked = await loadRankedArchiveItems("service")
		return { services, ranked }
	},
	component: ServicesPage,
})

import { AnswerFirst } from "@/components/answer-first"
import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import {
	loadRankedArchiveItems,
	RankedContentArchive,
} from "@/components/ranked-content-archive"
import { ServiceDirectory } from "@/components/service-directory"
import { getCollection } from "@/lib/content"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
	offerCatalogJsonLd,
} from "@/lib/seo"
import {
	serviceCategories,
	serviceCategorySlugs,
} from "@/lib/service-categories"
import { siteConfig } from "@/lib/site"

const description =
	"Plumbing, drain, and septic installation in Santa Cruz County plus selected Los Gatos, Saratoga, and Las Lomas addresses. Quotes are free."
const pageHeading = "Plumbing & Septic Services"

export const metadata: PageMetadata = buildPageMetadata({
	title: pageHeading,
	description,
	pathname: "/services",
	image: "/images/work/commercial-plumbing-installation.webp",
	eyebrow: "What we do",
})

function ServicesPage() {
	const { services, ranked } = Route.useLoaderData()
	const searchParams = Route.useSearch()

	return (
		<main id="main-content">
			<ContentHero
				description="Pick a service, or tell us what is going on. Quotes are free. We do not pump septic tanks."
				eyebrow="What we do"
				image="/images/work/commercial-plumbing-installation.webp"
				imageAlt="Professional plumbing installation"
				indexKind="service"
				title={pageHeading}
				variant="index"
			/>

			<AnswerFirst
				includeSepticNote
				place={siteConfig.serviceArea}
				work="plumbing and septic service"
			/>

			<nav
				aria-label="Service types"
				className="container-shell section-y-tight"
			>
				<ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
					{serviceCategorySlugs.map((slug) => {
						const category = serviceCategories[slug]
						return (
							<li className="scene-reveal" key={slug}>
								<Link
									prefetch={false}
									className="explore-card"
									href={`/service-category/${slug}`}
								>
									<span className="type-subtitle text-[1.0625rem]">
										{category.label}
									</span>
									<span className="text-muted-foreground mt-2 text-sm leading-relaxed">
										{category.description}
									</span>
									<span className="text-primary mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
										Browse {category.label.toLowerCase()}
										<ArrowRight aria-hidden="true" className="size-4" />
									</span>
								</Link>
							</li>
						)
					})}
				</ul>
			</nav>

			<nav
				aria-label="Comparison guides"
				className="container-shell pb-[var(--space-grid)]"
			>
				<p className="text-muted-foreground max-w-3xl text-sm leading-relaxed">
					Choosing between two common paths? See the{" "}
					<Link
						prefetch={false}
						className="text-link font-semibold"
						href={"/compare"}
					>
						compare guides
					</Link>{" "}
					for septic systems, water heaters, drains, piping, and sewer
					replacement.
				</p>
			</nav>

			<ServiceDirectory services={services} />

			<RankedContentArchive
				items={ranked}
				allLabel="All services"
				emptyLabel="No services in this category."
				noun={{ singular: "service", plural: "services" }}
				pageSize={13}
				pathname="/services"
				searchParams={searchParams}
				variant="service"
			/>

			<ContactCta
				description="Describe the leak, backup, water heater, or septic issue. We will point you to the right service."
				title="Not sure which service you need?"
			/>
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: pageHeading,
						description,
						pathname: "/services",
						items: services.map((item) => ({
							name: item.title,
							path: `/service-offerings/${item.slug}`,
						})),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: pageHeading, path: "/services" },
					]),
					offerCatalogJsonLd(),
				]}
			/>
		</main>
	)
}
