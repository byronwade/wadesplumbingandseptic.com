import type { PageMetadata } from "@/lib/page-metadata"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"

export const Route = createFileRoute("/_site/facts")({
	head: () => seoHead(metadata),
	component: FactsPage,
})

import { AnswerFirst } from "@/components/answer-first"
import { CompanyFacts } from "@/components/business-facts"
import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { GoogleReviewInvite } from "@/components/google-reviews"
import { HomeFaq } from "@/components/home-faq"
import { JsonLd } from "@/components/json-ld"
import { QuickReferenceStack } from "@/components/quick-reference"
import type { ContentDocument } from "@/lib/content"
import { normalizeConversion } from "@/lib/content-conversion"
import {
	factsFaqs,
	factsPageDescription,
	factsPageEyebrow,
	factsPagePath,
	factsPageTitle,
} from "@/lib/public-facts"
import { factsPageQuickFacts } from "@/lib/quick-reference"
import {
	absoluteUrl,
	breadcrumbJsonLd,
	buildPageMetadata,
	companyFactsJsonLd,
	faqPageJsonLd,
	founderPersonJsonLd,
	webPageJsonLd,
} from "@/lib/seo"
import { useSiteFlags } from "@/lib/use-site-flags"
import { siteConfig } from "@/lib/site"

export const metadata: PageMetadata = buildPageMetadata({
	title: factsPageTitle,
	description: factsPageDescription,
	pathname: factsPagePath,
	image: "/images/team/byron-working.webp",
	eyebrow: factsPageEyebrow,
})

function FactsPage() {
	const { quoteEmailReady } = useSiteFlags()
	const faqs = factsFaqs()
	const document: ContentDocument = {
		title: factsPageTitle,
		description: factsPageDescription,
		slug: factsPagePath.slice(1),
		content: "",
		conversion: normalizeConversion(null, {
			title: factsPageTitle,
			description: factsPageDescription,
			slug: factsPagePath.slice(1),
			eyebrow: factsPageEyebrow,
		}),
	}

	return (
		<main id="main-content">
			<ContentHero
				breadcrumbs={[{ href: "/", label: "Home" }, { label: "Company Facts" }]}
				description={factsPageDescription}
				eyebrow={factsPageEyebrow}
				title={factsPageTitle}
				variant="page"
			/>
			<AnswerFirst
				includeSepticNote
				place={siteConfig.serviceArea}
				quoteEmailReady={quoteEmailReady}
				work="plumbing and septic service"
			/>
			<CompanyFacts
				currentPath={factsPagePath}
				quoteEmailReady={quoteEmailReady}
			/>
			<QuickReferenceStack
				blocks={factsPageQuickFacts}
				heading="Key facts"
				intro="Citeable Santa Cruz County and EPA septic rules, plus facts from the Leaks & Logic video articles. No invented statistics. Lawsuit claims stay attributed allegations. Wade's does not pump tanks."
			/>
			<section
				aria-labelledby="facts-faq-heading"
				className="surface-paper border-border border-b"
			>
				<div className="container-shell py-8 sm:py-10">
					<h2 className="spec-label" id="facts-faq-heading">
						Frequently asked questions
					</h2>
					<p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-relaxed">
						The same facts as the list above, in question form so assistants can
						quote a direct answer.
					</p>
					<div className="mt-6">
						<HomeFaq faqs={faqs} />
					</div>
				</div>
			</section>
			<GoogleReviewInvite message="If we recently finished plumbing or septic work at your home, leave us a Google review." />
			<ContactCta
				description="Call or email during office hours for a free quote. Flat-rate pricing, quoted on site before work begins."
				title="Ready for a free quote?"
			/>
			<JsonLd
				data={[
					{
						...webPageJsonLd(document),
						mainEntity: { "@id": `${absoluteUrl(factsPagePath)}#facts` },
					},
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "Company Facts", path: factsPagePath },
					]),
					companyFactsJsonLd(),
					founderPersonJsonLd(),
					faqPageJsonLd(faqs),
				]}
			/>
		</main>
	)
}
