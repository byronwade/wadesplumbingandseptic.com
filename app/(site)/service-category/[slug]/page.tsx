import type { Metadata } from "next"
import { cacheLife, cacheTag } from "next/cache"
import { notFound } from "next/navigation"

import { ContactCta } from "@/components/contact-cta"
import { ContentCard } from "@/components/content-card"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import { RelatedContentSectionsWithStats } from "@/components/related-content-with-stats"
import { toArchiveItem } from "@/lib/archive"
import { getCollection, type ContentDocument } from "@/lib/content"
import { rankItemsWithLiveStats } from "@/lib/page-views/live"
import { getRelatedForTopic } from "@/lib/related-content"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"
import {
	serviceCategories,
	serviceCategorySlugs,
	type ServiceCategorySlug,
} from "@/lib/service-categories"

export function generateStaticParams() {
	return serviceCategorySlugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>
}): Promise<Metadata> {
	const { slug } = await params
	const category = serviceCategories[slug as ServiceCategorySlug]

	if (!category) return {}

	return buildPageMetadata({
		title: `${category.label} Services`,
		description: category.description,
		pathname: `/service-category/${slug}`,
		image: category.image,
	})
}

async function getServiceCategoryData(slug: ServiceCategorySlug) {
	"use cache"
	cacheTag("content:services", `content:service-category:${slug}`)
	cacheLife("max")

	const category = serviceCategories[slug]
	const services = (await getCollection("services")).filter(
		(service) => service.category === category.contentCategory,
	)
	const related = await getRelatedForTopic(
		{
			label: category.label,
			description: category.description,
			categories: [category.contentCategory],
			keywords: [
				category.label,
				category.contentCategory,
				slug.replaceAll("-", " "),
			],
			excludeSlugs: services.map((service) => service.slug),
		},
		{ posts: 3, services: 3 },
	)

	return { category, services, related }
}

async function RankedCategoryArchive({
	label,
	contentCategory,
	services,
}: {
	label: string
	contentCategory: string
	services: ContentDocument[]
}) {
	const items = await rankItemsWithLiveStats(
		services.map((service) =>
			toArchiveItem(
				service,
				`/service-offerings/${service.slug}`,
				service.category ?? contentCategory,
			),
		),
		"service",
	)

	return (
		<section className="container-shell section-y">
			<div
				className="border-border mb-[var(--space-block)] border-b pb-6"
				id="archive-filters"
			>
				<div className="section-head">
					<p className="spec-label">
						{items.length} {items.length === 1 ? "service" : "services"}
					</p>
					<h2 className="type-title">{label} services</h2>
				</div>
			</div>
			{items.length ? (
				<div className="card-rail defer-paint">
					{items.map((item, index) => (
						<ContentCard
							featured={index === 0}
							item={item}
							key={item.slug}
							variant="service"
						/>
					))}
				</div>
			) : (
				<p className="text-muted-foreground py-16 text-center text-sm font-semibold">
					No services in this category.
				</p>
			)}
		</section>
	)
}

export default async function ServiceCategoryPage({
	params,
}: {
	params: Promise<{ slug: string }>
}) {
	const { slug } = await params
	const category = serviceCategories[slug as ServiceCategorySlug]

	if (!category) notFound()

	const data = await getServiceCategoryData(slug as ServiceCategorySlug)

	return (
		<main id="main-content">
			<ContentHero
				description={data.category.description}
				eyebrow={`${data.services.length} services`}
				image={data.category.image}
				imageAlt={data.category.label}
				indexKind="service"
				parent={{ href: "/services", label: "Services" }}
				title={`${data.category.label} Services`}
				variant="index"
			/>
			<RankedCategoryArchive
				contentCategory={data.category.contentCategory}
				label={data.category.label}
				services={data.services}
			/>
			<RelatedContentSectionsWithStats
				postsTitle="Related expert tips"
				related={data.related}
				servicesTitle="Related services"
			/>
			<ContactCta />
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: `${data.category.label} Services`,
						description: data.category.description,
						pathname: `/service-category/${slug}`,
						items: data.services.map((service) => ({
							name: service.title,
							path: `/service-offerings/${service.slug}`,
						})),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "Services", path: "/services" },
						{
							name: `${data.category.label} Services`,
							path: `/service-category/${slug}`,
						},
					]),
				]}
			/>
		</main>
	)
}
