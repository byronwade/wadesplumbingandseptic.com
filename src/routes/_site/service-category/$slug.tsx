import { createFileRoute, notFound } from "@tanstack/react-router"

import { ContactCta } from "@/components/contact-cta"
import { ContentCard } from "@/components/content-card"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import { RelatedContentSectionsWithStats } from "@/components/related-content-with-stats"
import { toArchiveItem } from "@/lib/archive"
import { getCollection } from "@/lib/content"
import { seoHead } from "@/lib/head"
import { rankItemsWithLiveStats } from "@/lib/page-views/live"
import { getRelatedForTopic } from "@/lib/related-content"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"
import {
	serviceCategories,
	type ServiceCategorySlug,
} from "@/lib/service-categories"

function isServiceCategorySlug(slug: string): slug is ServiceCategorySlug {
	return slug in serviceCategories
}

export const Route = createFileRoute("/_site/service-category/$slug")({
	loader: async ({ params }) => {
		if (!isServiceCategorySlug(params.slug)) throw notFound()
		const category = serviceCategories[params.slug]
		const services = (await getCollection("services")).filter(
			(service) => service.category === category.contentCategory,
		)
		const [related, items] = await Promise.all([
			getRelatedForTopic(
				{
					label: category.label,
					description: category.description,
					categories: [category.contentCategory],
					keywords: [
						category.label,
						category.contentCategory,
						params.slug.replaceAll("-", " "),
					],
					excludeSlugs: services.map((service) => service.slug),
				},
				{ posts: 3, services: 3 },
			),
			rankItemsWithLiveStats(
				services.map((service) =>
					toArchiveItem(
						service,
						`/service-offerings/${service.slug}`,
						service.category ?? category.contentCategory,
					),
				),
				"service",
			),
		])
		return { category, services, related, items }
	},
	head: ({ loaderData, params }) => {
		if (!loaderData) return {}
		return seoHead(
			buildPageMetadata({
				title: loaderData.category.pageTitle,
				description: loaderData.category.description,
				pathname: `/service-category/${params.slug}`,
				image: loaderData.category.image,
			}),
		)
	},
	component: ServiceCategoryPage,
})

function ServiceCategoryPage() {
	const { category, services, related, items } = Route.useLoaderData()
	const slug = Route.useParams().slug

	return (
		<main id="main-content">
			<ContentHero
				description={category.description}
				eyebrow={`${services.length} services`}
				image={category.image}
				imageAlt={category.label}
				indexKind="service"
				parent={{ href: "/services", label: "Services" }}
				title={category.pageTitle}
				variant="index"
			/>
			<section className="container-shell section-y">
				<div
					className="border-border mb-[var(--space-block)] border-b pb-6"
					id="archive-filters"
				>
					<div className="section-head">
						<p className="spec-label">
							{items.length} {items.length === 1 ? "service" : "services"}
						</p>
						<h2 className="type-title">{category.label} services</h2>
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
			<RelatedContentSectionsWithStats
				postsTitle="Related expert tips"
				related={related}
				servicesTitle="Related services"
			/>
			<ContactCta />
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: category.pageTitle,
						description: category.description,
						pathname: `/service-category/${slug}`,
						items: services.map((service) => ({
							name: service.title,
							path: `/service-offerings/${service.slug}`,
						})),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "Services", path: "/services" },
						{
							name: category.pageTitle,
							path: `/service-category/${slug}`,
						},
					]),
				]}
			/>
		</main>
	)
}
