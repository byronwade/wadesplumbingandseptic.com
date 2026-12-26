import type { ContentDocument } from "@/lib/content"
import { getServiceImage } from "@/lib/service-images"
import {
	absoluteUrl,
	businessId,
	speakableSpecificationJsonLd,
	websiteId,
} from "@/lib/seo"

export function serviceOfferingPathname(slug: string) {
	return `/service-offerings/${slug}`
}

/**
 * WebPage node for a commercial service-offering URL. Connects
 * `${url}#webpage` to the Service entity, the sitewide LocalBusiness, and
 * the WebSite, matching the city × service graph pattern.
 */
export function serviceOfferingWebPageJsonLd(
	service: Pick<
		ContentDocument,
		"slug" | "title" | "description" | "category" | "image"
	>,
) {
	const url = absoluteUrl(serviceOfferingPathname(service.slug))
	const image = getServiceImage(service.category, service.image)
	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		"@id": `${url}#webpage`,
		url,
		name: service.title,
		description: service.description,
		isPartOf: { "@id": websiteId },
		about: { "@id": businessId },
		mainEntity: { "@id": `${url}#service` },
		publisher: { "@id": businessId },
		speakable: speakableSpecificationJsonLd(),
		primaryImageOfPage: {
			"@type": "ImageObject",
			url: absoluteUrl(image),
		},
	}
}
