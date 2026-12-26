import { AnswerFirst } from "@/components/answer-first"
import { CompactBusinessFacts } from "@/components/business-facts"
import { ServiceCityLinks } from "@/components/city-service-guides"
import { ServiceTownLinks } from "@/components/service-town-links"
import { ContentConversionCta } from "@/components/content-conversion-cta"
import { ContentGallery } from "@/components/content-gallery"
import { ContentHero, heroCrumbsFromTrail } from "@/components/content-hero"
import { GoogleReviewInvite } from "@/components/google-reviews"
import { JsonLd } from "@/components/json-ld"
import { OnThisPage } from "@/components/on-this-page"
import { PageViewTracker } from "@/components/page-view-tracker"
import { RelatedContentSectionsWithStats } from "@/components/related-content-with-stats"
import { ServiceContentSections } from "@/components/service-content-sections"
import { isSepticWork, serviceWorkLabel } from "@/lib/answer-first"
import type { ContentDocument } from "@/lib/content"
import type { PageViewStats } from "@/lib/page-views"
import { getCityServiceLinksForService } from "@/lib/city-service-pages"
import { templateWorkGallery } from "@/lib/verified-photos"
import { uniqueJumps, jumpsFromServiceSections } from "@/lib/page-jumps"
import type { RelatedContent } from "@/lib/related-content"
import { serviceOfferingImageAlt } from "@/lib/page-image-alts"
import { getServiceImage } from "@/lib/service-images"
import { parseServiceSections } from "@/lib/service-sections"
import {
	breadcrumbJsonLd,
	serviceFaqJsonLd,
	serviceJsonLd,
	servicePageBreadcrumbs,
} from "@/lib/seo"
import { serviceOfferingWebPageJsonLd } from "@/lib/service-page-schema"
import { siteConfig } from "@/lib/site"

export function ServiceLandingPage({
	service,
	related,
}: {
	service: ContentDocument
	related?: RelatedContent
	/** Kept on the public API; view counts are no longer shown on the page. */
	viewStats?: PageViewStats
}) {
	const image = getServiceImage(service.category, service.image)
	const category = service.category ?? "Service"
	const { sections } = parseServiceSections(service.content)
	const localPages = getCityServiceLinksForService(service.slug)
	const pageJumps = uniqueJumps([
		...jumpsFromServiceSections(sections),
		localPages.length ? { id: "local-pages", label: "Local details" } : null,
		{ id: "towns-we-serve", label: "Towns" },
		{ id: "get-a-quote", label: "Quote" },
	])
	const breadcrumbs = servicePageBreadcrumbs(service)
	const faqSchema = serviceFaqJsonLd(
		sections.filter((section) => section.kind === "faq").flatMap((s) => s.faqs),
	)

	return (
		<main id="main-content">
			<PageViewTracker kind="service" slug={service.slug} />
			<ContentHero
				breadcrumbs={heroCrumbsFromTrail(breadcrumbs)}
				description={service.description}
				eyebrow={category}
				image={image}
				imageAlt={service.imageAlt ?? serviceOfferingImageAlt(service.title)}
				title={service.heroTitle ?? service.title}
				variant="service"
			/>

			<OnThisPage items={pageJumps} />

			<AnswerFirst
				className="scene-reveal"
				includeSepticNote={isSepticWork(service.title)}
				place={siteConfig.serviceArea}
				work={serviceWorkLabel(service.title).toLowerCase()}
			/>

			<section
				aria-labelledby="service-facts-heading"
				className="border-border bg-card scene-reveal border-b"
			>
				<CompactBusinessFacts />
			</section>

			<ServiceContentSections
				asideBody={
					category.toLowerCase().includes("septic")
						? "Clear recommendations before work begins. Careful septic work that protects your tank, filter, and drainfield."
						: "Clear recommendations before work begins. Licensed local crews, honest options, and a clean finish."
				}
				asideTitle={`Licensed ${category.toLowerCase()} work across Santa Cruz County`}
				category={category}
				content={service.content}
			/>

			<ContentGallery
				images={templateWorkGallery.map((image) => ({
					src: image.src,
					alt: image.alt,
					caption: image.caption,
					width: image.width,
					height: image.height,
				}))}
				variant="rail"
			/>

			<ServiceCityLinks serviceSlug={service.slug} />
			<ServiceTownLinks />

			{related ? (
				<RelatedContentSectionsWithStats
					postsTitle="Related guides"
					related={related}
					servicesTitle="Related services"
				/>
			) : null}
			<GoogleReviewInvite message="If we recently finished this work at your home, leave us a Google review." />
			<ContentConversionCta echoPromise conversion={service.conversion} />
			<JsonLd
				data={[
					serviceOfferingWebPageJsonLd(service),
					serviceJsonLd(service),
					...(faqSchema ? [faqSchema] : []),
					breadcrumbJsonLd(breadcrumbs),
				]}
			/>
		</main>
	)
}
