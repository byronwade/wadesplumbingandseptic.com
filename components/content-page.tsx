import type { Route } from "next"

import { isSepticWork } from "@/lib/answer-first"
import type { ContentDocument } from "@/lib/content"
import { faqSectionBody, splitContentBands } from "@/lib/content-conversion"
import { resolveContentLayout } from "@/lib/content-layout"
import type { PageViewStats } from "@/lib/page-views"
import { townAssistantFaqs } from "@/lib/public-facts"
import type { RelatedContent } from "@/lib/related-content"
import {
	articleJsonLd,
	breadcrumbJsonLd,
	cityNameFromServiceArea,
	extractFaqPairs,
	faqPageJsonLd,
	serviceAreaJsonLd,
	serviceJsonLd,
	webPageJsonLd,
} from "@/lib/seo"
import {
	coverageDependsOnAddress,
	serviceAreaLocations,
} from "@/lib/service-areas"
import { siteConfig } from "@/lib/site"
import { extractSectionHeadings } from "@/lib/heading-anchors"
import { estimateReadingMinutes, formatReadingTime } from "@/lib/reading-time"
import { stripLeadingMarkdownImage } from "@/lib/sanitize-content"

import { AnswerFirst } from "@/components/answer-first"
import { ArticleAside } from "@/components/article-aside"
import { CompanyFacts } from "@/components/business-facts"
import { GuideLocalLinks } from "@/components/guide-local-links"
import { CityServiceGuides } from "@/components/city-service-guides"
import { TownPageLinks } from "@/components/town-page-links"
import { ContentConversionCta } from "@/components/content-conversion-cta"
import { ContentGallery } from "@/components/content-gallery"
import { ContentHero } from "@/components/content-hero"
import { ContentSectionBands } from "@/components/content-section-bands"
import { GoogleReviewInvite } from "@/components/google-reviews"
import { HomeFaq } from "@/components/home-faq"
import { JsonLd } from "@/components/json-ld"
import { MarkdownContent } from "@/components/markdown-content"
import { PageViewTracker } from "@/components/page-view-tracker"
import { PageViewsStat } from "@/components/page-views-stat"
import { RelatedContentSectionsWithStats } from "@/components/related-content-with-stats"
import { ContactLeadSlot } from "@/components/contact-lead"

function formatPostDate(date: string) {
	return new Intl.DateTimeFormat("en-US", {
		year: "numeric",
		month: "long",
		day: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${date}T00:00:00Z`))
}

export function ContentPage({
	document,
	isPost = false,
	related,
	viewStats,
	searchParams,
}: {
	document: ContentDocument
	isPost?: boolean
	related?: RelatedContent
	viewStats?: PageViewStats
	searchParams?: Promise<{ quote?: string | string[] }>
}) {
	const isServiceArea = document.slug.startsWith("service-area/")
	const isFaq = document.slug === "faq"
	const layout = resolveContentLayout(document, { isPost })
	const marketing = layout === "marketing"

	const breadcrumbs = [
		{ name: "Home", path: "/" },
		...(isPost
			? [{ name: "Expert Tips", path: "/expert-tips" }]
			: isServiceArea
				? [{ name: "Service Areas", path: "/service-areas" }]
				: isFaq
					? [{ name: "Company", path: "/about-us" }]
					: []),
		{ name: document.title, path: `/${document.slug}` },
	]

	const parent = isPost
		? { href: "/expert-tips" as Route, label: "Expert Tips" }
		: isServiceArea
			? { href: "/service-areas" as Route, label: "Service Areas" }
			: undefined

	// About Us has a reviewed general FAQ and a separate legacy commercial
	// section. Only the reviewed answers belong in its structured data. City
	// pages carry the same "Frequently Asked Questions" section.
	const faqContent = isFaq
		? document.content
		: document.slug === "about-us" ||
			  document.slug === "contact" ||
			  isServiceArea
			? splitContentBands(document.content).sections.find(
					(section) => section.heading === "Frequently Asked Questions",
				)?.body
			: isPost
				? faqSectionBody(document.content)
				: undefined
	const townLocation = isServiceArea
		? serviceAreaLocations.find((area) => area.href === `/${document.slug}`)
		: undefined
	const townFaqs = townLocation ? townAssistantFaqs(townLocation) : []
	const markdownFaqs = faqContent ? extractFaqPairs(faqContent) : []
	const faqPairs = [
		...townFaqs,
		...markdownFaqs.filter(
			(faq) => !townFaqs.some((item) => item.question === faq.question),
		),
	]

	const jsonLd = [
		isPost
			? articleJsonLd(document)
			: isServiceArea
				? serviceAreaJsonLd(document, cityNameFromServiceArea(document))
				: webPageJsonLd(document),
		breadcrumbJsonLd(breadcrumbs),
		...(faqPairs.length ? [faqPageJsonLd(faqPairs)] : []),
		...(document.slug === "santa-cruz-septic-inspection-at-sale"
			? [
					serviceJsonLd(document, {
						pathname: `/${document.slug}`,
						serviceType: "Septic inspection",
					}),
				]
			: []),
	]

	const showAnswerFirst =
		isPost ||
		isServiceArea ||
		isFaq ||
		document.slug === "contact" ||
		document.slug === "about-us" ||
		document.slug.startsWith("compare/")
	const answerPlace = isServiceArea
		? cityNameFromServiceArea(document)
		: siteConfig.serviceArea
	const confirmAddress = townLocation
		? coverageDependsOnAddress(townLocation)
		: false

	const articleBody =
		isPost && document.image
			? stripLeadingMarkdownImage(document.content)
			: document.content

	const readingTime = isPost
		? formatReadingTime(estimateReadingMinutes(articleBody))
		: null

	const articleMeta = isPost ? (
		<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
			<p className="type-meta text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
				{document.date ? (
					<span>
						Published{" "}
						<time dateTime={document.date}>
							{formatPostDate(document.date)}
						</time>
					</span>
				) : null}
				{document.date && readingTime ? (
					<span aria-hidden="true" className="text-border">
						·
					</span>
				) : null}
				{readingTime ? <span>{readingTime}</span> : null}
				{document.updated ? (
					<>
						<span aria-hidden="true" className="text-border">
							·
						</span>
						<span>
							Updated{" "}
							<time dateTime={document.updated}>
								{formatPostDate(document.updated)}
							</time>
						</span>
					</>
				) : null}
			</p>
			{viewStats && (viewStats.unique > 0 || viewStats.views > 0) ? (
				<PageViewsStat
					totalViews={viewStats.views}
					trendingScore={viewStats.trending}
					uniqueViews={viewStats.unique}
				/>
			) : null}
		</div>
	) : null

	return (
		<main id="main-content">
			{isPost ? <PageViewTracker kind="tip" slug={document.slug} /> : null}
			<ContentHero
				description={document.description}
				eyebrow={document.eyebrow ?? document.category}
				image={document.image}
				imageAlt={document.imageAlt}
				meta={articleMeta}
				pageCta={document.slug === "contact" ? "call" : "contact"}
				parent={parent}
				title={document.heroTitle ?? document.title}
				variant={isPost ? "article" : "page"}
			/>

			{document.slug === "contact" && searchParams ? (
				<ContactLeadSlot searchParams={searchParams} />
			) : null}

			{showAnswerFirst ? (
				<AnswerFirst
					confirmAddress={confirmAddress}
					includeSepticNote={
						isServiceArea ||
						isFaq ||
						document.slug === "contact" ||
						document.slug === "about-us" ||
						isSepticWork(document.title)
					}
					place={answerPlace}
					work="plumbing and septic service"
				/>
			) : null}

			{townLocation ? (
				<section
					aria-labelledby="town-intent-faqs-heading"
					className="border-border bg-card border-b"
				>
					<div className="container-shell py-6 sm:py-8">
						<h2 className="spec-label" id="town-intent-faqs-heading">
							Questions people ask
						</h2>
						<p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed">
							Direct answers for plumbing and septic work in {townLocation.name}
							. Quotes are free.
						</p>
						<div className="mt-5">
							<HomeFaq faqs={townFaqs} />
						</div>
					</div>
				</section>
			) : null}

			{document.slug === "about-us" ? <CompanyFacts /> : null}

			{document.slug === "testimonials" ? <GoogleReviewInvite /> : null}
			{document.slug === "faq" ? (
				<GoogleReviewInvite message="If we recently finished plumbing or septic work at your home, leave us a Google review." />
			) : null}
			{document.slug === "about-us" ? (
				<GoogleReviewInvite message="If we recently finished plumbing or septic work at your home, leave us a Google review." />
			) : null}
			{document.slug === "thank-you" ? (
				<GoogleReviewInvite message="If we recently finished plumbing or septic work at your home, leave us a Google review." />
			) : null}

			{marketing ? (
				<>
					{document.gallery?.length ? (
						<ContentGallery images={document.gallery} variant="rail" />
					) : null}
					<ContentSectionBands content={articleBody} />
				</>
			) : isPost ? (
				<div className="article-wide-shell grid grid-cols-1 gap-16 pt-8 pb-[var(--space-section-y)] sm:pt-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
					<article className="min-w-0">
						{document.gallery?.length ? (
							<ContentGallery images={document.gallery} />
						) : null}
						<MarkdownContent anchorHeadings content={articleBody} demoteH1 />
						{related ? (
							<GuideLocalLinks
								services={related.services}
								towns={related.towns}
							/>
						) : null}
					</article>
					<ArticleAside headings={extractSectionHeadings(articleBody)} />
				</div>
			) : (
				<article className="article-shell section-y">
					{document.gallery?.length ? (
						<ContentGallery images={document.gallery} />
					) : null}
					<MarkdownContent content={articleBody} demoteH1 />
				</article>
			)}

			{document.slug === "contact" ? (
				<GoogleReviewInvite message="If we recently finished work at your home, leave us a Google review." />
			) : null}

			{isServiceArea ? (
				<>
					<TownPageLinks pathname={`/${document.slug}`} />
					<CityServiceGuides pathname={`/${document.slug}`} />
					<GoogleReviewInvite message="If we recently finished plumbing or septic work at your home, leave us a Google review." />
				</>
			) : null}

			{related ? <RelatedContentSectionsWithStats related={related} /> : null}
			<ContentConversionCta
				conversion={document.conversion}
				secondaryAction={
					document.slug === "contact"
						? { label: "Email Us", contact: "email" }
						: document.slug.startsWith("careers")
							? { label: "Email Us", contact: "email" }
							: undefined
				}
			/>
			<JsonLd data={jsonLd} />
		</main>
	)
}
