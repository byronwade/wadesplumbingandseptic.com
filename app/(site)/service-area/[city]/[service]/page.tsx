import type { Metadata } from "next"
import type { Route } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Check } from "@/components/icons"

import { AnswerFirst } from "@/components/answer-first"
import { CompactBusinessFacts } from "@/components/business-facts"
import { CallButton } from "@/components/call-button"
import { ContactCta } from "@/components/contact-cta"
import { FreeQuoteButton } from "@/components/free-quote-button"
import { ContentHero } from "@/components/content-hero"
import { OnThisPage } from "@/components/on-this-page"
import { GoogleReviewInvite } from "@/components/google-reviews"
import { JsonLd } from "@/components/json-ld"
import { MarkdownContent } from "@/components/markdown-content"
import { cityServiceFaqs, isSepticWork } from "@/lib/answer-first"
import { contactInfo } from "@/lib/contact"
import {
	cityServicePath,
	getCityLocation,
	getCityServicePage,
	getCityServiceStaticParams,
	getNearbyCityLocations,
} from "@/lib/city-service-pages"
import { weekdayHoursPhrase } from "@/lib/public-facts"
import { quoteEmailConfigured } from "@/lib/quote-request"
import { getDocument } from "@/lib/content"
import { gbpServiceType } from "@/lib/gbp-services"
import { cityServiceImageAlt } from "@/lib/page-image-alts"
import { getServiceImage } from "@/lib/service-images"
import {
	absoluteUrl,
	breadcrumbJsonLd,
	buildPageMetadata,
	businessId,
	openingHoursJsonLd,
	serviceAreaPlaceJsonLd,
	serviceFaqJsonLd,
	speakableSpecificationJsonLd,
	websiteId,
} from "@/lib/seo"
import { coverageDependsOnAddress } from "@/lib/service-areas"
import { siteConfig } from "@/lib/site"

const chipClass =
	"surface-panel inline-flex min-h-10 max-w-full items-center px-[min(1rem,16px)] py-[min(0.5rem,8px)] text-sm font-semibold [overflow-wrap:anywhere]"

export function generateStaticParams() {
	return getCityServiceStaticParams()
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ city: string; service: string }>
}): Promise<Metadata> {
	const { city, service } = await params
	const page = getCityServicePage(city, service)
	const location = getCityLocation(city)

	if (!page || !location) return {}

	const issue = page.commonIssues[0]!.replace(/\.$/, "")
	const septicNote = isSepticWork(page.serviceTitle)
		? " We do not pump tanks."
		: ""
	const description =
		page.metaDescription?.trim() ||
		`${page.serviceTitle} for ${location.name} homes.${septicNote} ${issue}. Quotes are free. Call 831.225.4344.`
	const serviceDoc = await getDocument("services", service)
	const image = getServiceImage(
		serviceDoc?.category,
		serviceDoc?.image ?? "/images/locations/santa-cruz-plumber.webp",
	)
	return buildPageMetadata({
		title: `${page.serviceTitle} in ${location.name}, CA`,
		description,
		pathname: cityServicePath(city, service),
		image,
	})
}

export default async function CityServicePage({
	params,
}: {
	params: Promise<{ city: string; service: string }>
}) {
	const { city, service } = await params
	const page = getCityServicePage(city, service)
	const location = getCityLocation(city)

	if (!page || !location) notFound()

	const quoteEmailReady = quoteEmailConfigured()
	const serviceDoc = await getDocument("services", service)
	const image = getServiceImage(
		serviceDoc?.category,
		serviceDoc?.image ?? "/images/locations/santa-cruz-plumber.webp",
	)
	const nearby = getNearbyCityLocations(page.nearbySlugs)
	const serviceHref = `/service-offerings/${service}` as Route
	const cityHubHref = location.href as Route
	const pathname = cityServicePath(city, service)

	const hours = openingHoursJsonLd()
	const pageUrl = `${siteConfig.url}${pathname}`
	const pageName = `${page.serviceTitle} in ${location.name}`
	const issue = page.commonIssues[0]!.replace(/\.$/, "")
	const septicNote = isSepticWork(page.serviceTitle)
		? " We do not pump tanks."
		: ""
	const pageDescription =
		page.metaDescription?.trim() ||
		`${page.serviceTitle} for ${location.name} homes.${septicNote} ${issue}. Quotes are free. Call 831.225.4344.`
	const schema = {
		"@context": "https://schema.org",
		"@type": "Service",
		"@id": `${pageUrl}#service`,
		name: pageName,
		description: page.localAngle,
		url: pageUrl,
		serviceType: gbpServiceType(page.serviceSlug, page.serviceTitle),
		areaServed: serviceAreaPlaceJsonLd(location),
		provider: {
			"@id": businessId,
		},
		hoursAvailable: hours,
		availableChannel: {
			"@type": "ServiceChannel",
			serviceUrl: `${siteConfig.url}/contact`,
			servicePhone: {
				"@type": "ContactPoint",
				telephone: siteConfig.phoneE164,
				contactType: "customer service",
				hoursAvailable: hours,
			},
		},
	}
	const webPage = {
		"@context": "https://schema.org",
		"@type": "WebPage",
		"@id": `${pageUrl}#webpage`,
		url: pageUrl,
		name: pageName,
		description: pageDescription,
		isPartOf: { "@id": websiteId },
		about: { "@id": `${absoluteUrl(location.href)}#area` },
		mainEntity: { "@id": `${pageUrl}#service` },
		publisher: { "@id": businessId },
		speakable: speakableSpecificationJsonLd(),
		primaryImageOfPage: {
			"@type": "ImageObject",
			url: absoluteUrl(image),
		},
	}

	const faqs = cityServiceFaqs(
		page.serviceTitle,
		location,
		page.localAngle,
		page.commonIssues,
		page.faq,
		quoteEmailReady,
	)
	const faqSchema = serviceFaqJsonLd(faqs)
	const jsonLd = [
		webPage,
		schema,
		breadcrumbJsonLd([
			{ name: "Home", path: "/" },
			{ name: "Service Areas", path: "/service-areas" },
			{ name: location.name, path: location.href },
			{ name: page.serviceTitle, path: pathname },
		]),
		...(faqSchema ? [faqSchema] : []),
	]

	return (
		<main id="main-content">
			<ContentHero
				breadcrumbs={[
					{ href: "/" as Route, label: "Home" },
					{ href: "/service-areas" as Route, label: "Service Areas" },
					{ href: cityHubHref, label: location.name },
					{ label: page.serviceTitle },
				]}
				description={`${page.serviceTitle} for ${location.name}, ${location.county}. Quotes are free. Call ${siteConfig.phone} ${weekdayHoursPhrase()}.`}
				eyebrow={`${location.name}, CA`}
				image={image}
				imageAlt={cityServiceImageAlt(page.serviceTitle, location.name)}
				title={`${page.serviceTitle} in ${location.name}`}
				variant="service"
			/>

			<OnThisPage
				items={[
					{ id: "local-context", label: "Local details" },
					{ id: "local-issues", label: "Issues" },
					{ id: "service-details", label: "What we do" },
					{ id: "faq", label: "FAQ" },
					{ id: "get-a-quote", label: "Quote" },
				]}
			/>

			<AnswerFirst
				className="scene-reveal"
				confirmAddress={coverageDependsOnAddress(location)}
				includeSepticNote={isSepticWork(page.serviceTitle)}
				place={`${location.name}, ${location.county}`}
				work={page.serviceTitle.toLowerCase()}
			/>

			<section
				aria-labelledby="service-facts-heading"
				className="border-border bg-card scene-reveal border-b"
			>
				<CompactBusinessFacts />
			</section>

			<section className="section-y surface-paper" id="local-context">
				<div className="container-shell">
					<div className="scene-reveal mx-auto max-w-3xl">
						<p className="spec-label">Local context</p>
						<h2 className="type-title mt-3">
							Why this matters in {location.name}
						</h2>
						<p className="type-lead mt-4">{page.localAngle}</p>
						{page.localDetail ? (
							<MarkdownContent
								className="type-body text-muted-foreground mt-4"
								content={page.localDetail}
							/>
						) : null}
						<div className="mt-8 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:flex-row sm:items-center">
							<CallButton
								className="w-full sm:w-auto"
								desktopLabel={`Call ${contactInfo.phoneDisplay}`}
								size="lg"
							/>
							<FreeQuoteButton
								className="w-full justify-center sm:w-auto"
								variant="outline"
							/>
						</div>
					</div>
				</div>
			</section>

			<section
				className="surface-sunken border-border border-y"
				id="local-issues"
			>
				<div className="container-shell section-y">
					<div className="mx-auto max-w-3xl">
						<p className="spec-label">Common local issues</p>
						<h2 className="type-title mt-3">
							What {location.name} homeowners call about
						</h2>
						<ul className="mt-[var(--space-block)] grid">
							{page.commonIssues.map((issue) => (
								<li className="spec-row text-sm font-semibold" key={issue}>
									<span className="bg-accent text-accent-foreground mt-0.5 grid size-[min(1.75rem,28px)] shrink-0 place-items-center rounded-md">
										<Check
											aria-hidden="true"
											className="size-[min(0.875rem,14px)]"
										/>
									</span>
									{issue}
								</li>
							))}
						</ul>
						{page.permitNote ? (
							<p className="type-body text-muted-foreground mt-8">
								{page.permitNote}
							</p>
						) : null}
					</div>
				</div>
			</section>

			<section className="container-shell section-y" id="service-details">
				<div className="mx-auto max-w-3xl">
					<p className="spec-label">Service details</p>
					<h2 className="type-title mt-3">What the job includes</h2>
					<p className="type-lead mt-4">
						This {location.name} page covers local conditions for{" "}
						{page.serviceTitle.toLowerCase()}. For the full county-wide scope,
						materials, and process, see the main service page. For neighborhood
						context across plumbing and septic, start at the {location.name}{" "}
						hub.
					</p>
					<ul className="mt-8 grid grid-cols-1 gap-[min(0.5rem,8px)] sm:grid-cols-2">
						<li>
							<Link
								prefetch={false}
								className="related-link-card"
								href={serviceHref}
							>
								{page.serviceTitle} (county overview)
							</Link>
						</li>
						<li>
							<Link
								prefetch={false}
								className="related-link-card"
								href={cityHubHref}
							>
								All {location.name} plumbing and septic
							</Link>
						</li>
						{(page.relatedGuides ?? []).map((guide) => (
							<li key={guide.href}>
								<Link
									prefetch={false}
									className="related-link-card"
									href={guide.href as Route}
								>
									{guide.title}
								</Link>
							</li>
						))}
					</ul>
				</div>
			</section>

			{faqs.length ? (
				<section className="surface-sunken border-border border-y" id="faq">
					<div className="container-shell section-y">
						<div className="mx-auto max-w-3xl">
							<p className="spec-label">FAQ</p>
							<h2 className="type-title mt-3">Quick answers</h2>
							<dl className="mt-[var(--space-block)] grid min-w-0 gap-6">
								{faqs.map((item) => (
									<div className="min-w-0" key={item.question}>
										<dt className="type-title text-xl">{item.question}</dt>
										<dd className="type-body text-muted-foreground mt-2 min-w-0">
											{item.answer}
										</dd>
									</div>
								))}
							</dl>
						</div>
					</div>
				</section>
			) : null}

			{page.sources?.length ? (
				<section className="container-shell section-y">
					<div className="mx-auto max-w-3xl">
						<p className="spec-label">Citations</p>
						<h2 className="type-title mt-3">Sources</h2>
						<ul className="type-body text-muted-foreground mt-6 grid gap-2">
							{page.sources.map((source) => (
								<li key={source.href}>
									{source.publisher},{" "}
									<a
										className="text-foreground font-semibold underline decoration-current/25 underline-offset-4 hover:decoration-current"
										href={source.href}
										rel="noreferrer"
										target="_blank"
									>
										{source.title}
									</a>
								</li>
							))}
						</ul>
					</div>
				</section>
			) : null}

			{nearby.length ? (
				<section className="container-shell section-y">
					<div className="mx-auto max-w-3xl">
						<p className="spec-label">Nearby</p>
						<h2 className="type-title mt-3">Other cities we serve</h2>
						<ul className="mt-6 flex flex-wrap gap-[min(0.75rem,12px)]">
							{nearby.map((item) => (
								<li className="max-w-full min-w-0" key={item.slug}>
									<Link
										prefetch={false}
										className={chipClass}
										href={item.href as Route}
									>
										{item.name} plumbing and septic
									</Link>
								</li>
							))}
						</ul>
					</div>
				</section>
			) : null}

			<GoogleReviewInvite message="If we recently finished this work at your home, leave us a Google review." />
			<div id="get-a-quote">
				<ContactCta />
			</div>
			<JsonLd data={jsonLd} />
		</main>
	)
}
