import { createFileRoute } from "@tanstack/react-router"

import { ServiceLandingPage } from "@/components/service-landing-page"
import { seoHead } from "@/lib/head"
import { getServiceImage } from "@/lib/service-images"
import { buildPageMetadata } from "@/lib/seo"
import { loadServiceOffering } from "@/lib/site-data.functions"

export const Route = createFileRoute("/_site/service-offerings/$slug")({
	loader: ({ params }) => loadServiceOffering({ data: { slug: params.slug } }),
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
