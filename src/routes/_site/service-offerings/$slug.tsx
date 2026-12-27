import { createFileRoute, notFound } from "@tanstack/react-router"

import { ServiceLandingPage } from "@/components/service-landing-page"
import { getDocument } from "@/lib/content"
import { seoHead } from "@/lib/head"
import { getLiveViewStats } from "@/lib/page-views/live"
import { getRelatedForService } from "@/lib/related-content"
import { getServiceImage } from "@/lib/service-images"
import { buildPageMetadata } from "@/lib/seo"

export const Route = createFileRoute("/_site/service-offerings/$slug")({
	loader: async ({ params }) => {
		const service = await getDocument("services", params.slug)
		if (!service) throw notFound()
		const [related, viewStats] = await Promise.all([
			getRelatedForService(service),
			getLiveViewStats("service", service.slug),
		])
		return { service, related, viewStats }
	},
	head: ({ loaderData }) => {
		if (!loaderData) return {}
		const { service } = loaderData
		return seoHead(
			buildPageMetadata({
				title: service.title,
				description: service.description,
				pathname: `/service-offerings/${service.slug}`,
				image: getServiceImage(service.category, service.image),
				eyebrow: service.category ?? "Service",
			}),
		)
	},
	component: ServiceOfferingPage,
})

function ServiceOfferingPage() {
	const { service, related, viewStats } = Route.useLoaderData()
	return (
		<ServiceLandingPage
			related={related}
			service={service}
			viewStats={viewStats}
		/>
	)
}
