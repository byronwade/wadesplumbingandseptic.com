import { lazyOnClient } from "@/lib/client-only"

import { isSepticWork } from "@/lib/answer-first"
import type { ContentDocument } from "@/lib/content"
import {
	faqMarkdownForPage,
	splitArticleTranscript,
	splitIntroAndBody,
} from "@/lib/content-conversion"
import { resolveContentLayout } from "@/lib/content-layout"
import type { PageViewStats } from "@/lib/page-views"
import { townAssistantFaqs } from "@/lib/public-facts"
import type { RelatedContent } from "@/lib/related-content"
import {
	aboutPageJsonLd,
	articleJsonLd,
	contactPageJsonLd,
	breadcrumbJsonLd,
	cityNameFromServiceArea,
	contentPageBreadcrumbs,
	extractFaqPairs,
	faqPageJsonLd,
	founderPersonJsonLd,
	serviceAreaJsonLd,
	serviceAreaWebPageJsonLd,
	serviceJsonLd,
	videoObjectJsonLd,
	webPageJsonLd,
} from "@/lib/seo"
import {
	coverageDependsOnAddress,
	serviceAreaLocations,
} from "@/lib/service-areas"
import { leaksAndLogicEpisodes } from "@/lib/leaks-and-logic"
import { siteConfig } from "@/lib/site"
import { splitContentBands } from "@/lib/content-conversion"
import { extractSectionHeadings } from "@/lib/heading-anchors"
import { jumpsFromHeadings } from "@/lib/page-jumps"
import { estimateReadingMinutes, formatReadingTime } from "@/lib/reading-time"
import { stripFeaturedMarkdownImage } from "@/lib/sanitize-content"
import { youtubeWalkthroughCaption } from "@/lib/video"

import { AnswerFirst } from "@/components/answer-first"
import { ArticleAside } from "@/components/article-aside"
import { ArticleTranscript } from "@/components/article-transcript"
import { CompanyFacts } from "@/components/business-facts"
import { GuideLocalLinks } from "@/components/guide-local-links"
import { CityServiceGuides } from "@/components/city-service-guides"
import { TownPageLinks } from "@/components/town-page-links"
import { ContentConversionCta } from "@/components/content-conversion-cta"
import { ContentGallery } from "@/components/content-gallery"
import {
	ContactHeroActions,
	ContentHero,
	HeroContactLead,
	heroCrumbsFromTrail,
} from "@/components/content-hero"
import { ContentSectionBands } from "@/components/content-section-bands"
import { GoogleReviewInvite } from "@/components/google-reviews"
import { HomeFaq } from "@/components/home-faq"
import { JsonLd } from "@/components/json-ld"
import { MarkdownContent } from "@/components/markdown-content"
import { OnThisPage } from "@/components/on-this-page"
import { RelatedContentSectionsWithStats } from "@/components/related-content-with-stats"
import { TipsSignupSlot } from "@/components/tips-signup-slot"
import { useSiteFlags } from "@/lib/use-site-flags"

const ContactLeadSlot = lazyOnClient(() =>
	import("@/components/contact-lead").then((mod) => mod.ContactLeadSlot),
)
const PageViewTracker = lazyOnClient(() =>
	import("@/components/page-view-tracker").then((mod) => mod.PageViewTracker),
)
const YouTubeLiteEmbed = lazyOnClient(() =>
	import("@/components/youtube-lite-embed").then((mod) => mod.YouTubeLiteEmbed),
)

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
	searchParams,
}: {
	document: ContentDocument
	isPost?: boolean
	related?: RelatedContent
	/** Kept on the public API; view counts are no longer shown on the page. */
	viewStats?: PageViewStats
	searchParams?: {
		quote?: string | string[]
		tips?: string | string[]
	}
}) {
	const { quoteEmailReady } = useSiteFlags()
	const isServiceArea = document.slug.startsWith("service-area/")
	const isFaq = document.slug === "faq"
	const layout = resolveContentLayout(document, { isPost })
	const marketing = layout === "marketing"
	const filmHero =
		document.slug === "about-us" || document.slug === "septic-solutions"

	const breadcrumbs = contentPageBreadcrumbs(document, { isPost })

	const faqContent = faqMarkdownForPage(document.content, document.slug, {
		isPost,
		isFaq,
	})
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

	const cityName = isServiceArea ? cityNameFromServiceArea(document) : ""
	const pageEntities = isPost
		? [articleJsonLd(document)]
		: isServiceArea
			? [
					serviceAreaWebPageJsonLd(document, cityName),
					serviceAreaJsonLd(document, cityName),
				]
			: document.slug === "about-us"
				? [aboutPageJsonLd(document)]
				: document.slug === "contact"
					? [contactPageJsonLd(document)]
					: [webPageJsonLd(document)]

	const jsonLd = [
		...pageEntities,
		breadcrumbJsonLd(breadcrumbs),
		...(faqPairs.length ? [faqPageJsonLd(faqPairs)] : []),
		...(document.slug === "about-us" ? [founderPersonJsonLd()] : []),
		...(isPost && document.video
			? [founderPersonJsonLd(), videoObjectJsonLd(document, document.video)]
			: []),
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
		document.slug === "maintenance-guide" ||
		document.slug === "septic-solutions" ||
		document.slug.startsWith("compare/")
	const answerPlace = isServiceArea ? cityName : siteConfig.serviceArea
	const confirmAddress = townLocation
		? coverageDependsOnAddress(townLocation)
		: false

	const articleBody =
		isPost && document.image
			? stripFeaturedMarkdownImage(document.content, document.image)
			: document.content
	const {
		body: articleWithoutTranscript,
		transcript,
		after: articleAfterTranscript,
	} = isPost
		? splitArticleTranscript(articleBody)
		: { body: articleBody, transcript: undefined, after: undefined }
	const videoIntro = document.video
		? splitIntroAndBody(articleWithoutTranscript)
		: null

	const readingTime = isPost
		? formatReadingTime(estimateReadingMinutes(articleBody))
		: null

	const articleHeadings = extractSectionHeadings(
		articleAfterTranscript
			? `${articleWithoutTranscript}\n\n${articleAfterTranscript}`
			: articleWithoutTranscript,
	)
	const pageJumps = jumpsFromHeadings([
		...(isPost
			? articleHeadings
			: splitContentBands(articleBody).sections.map((section) => ({
					text: section.heading,
				}))),
		{ id: "get-a-quote", text: "Quote" },
	])

	const articleMeta = isPost ? (
		<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
			<p className="type-meta flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
				{document.date ? (
					<span>
						Published{" "}
						<time dateTime={document.date}>
							{formatPostDate(document.date)}
						</time>
					</span>
				) : null}
				{document.date && readingTime ? (
					<span aria-hidden="true" className="opacity-40">
						·
					</span>
				) : null}
				{readingTime ? <span>{readingTime}</span> : null}
				{document.updated ? (
					<>
						<span aria-hidden="true" className="opacity-40">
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
		</div>
	) : null

	return (
		<main id="main-content">
			{isPost ? <PageViewTracker kind="tip" slug={document.slug} /> : null}
			<ContentHero
				actions={
					document.slug === "contact" ? <ContactHeroActions /> : undefined
				}
				breadcrumbs={heroCrumbsFromTrail(breadcrumbs)}
				compact={document.slug === "contact"}
				description={
					document.slug === "contact" ? (
						<HeroContactLead />
					) : (
						document.description
					)
				}
				eyebrow={
					document.video
						? "Leaks & Logic"
						: (document.eyebrow ?? document.category)
				}
				image={document.video ? undefined : document.image}
				imageAlt={document.imageAlt}
				meta={articleMeta}
				showActions={document.slug !== "contact"}
				title={document.heroTitle ?? document.title}
				variant={
					isPost
						? document.video
							? "film"
							: "article"
						: filmHero
							? "service"
							: "page"
				}
			>
				{document.video ? (
					<YouTubeLiteEmbed
						caption={youtubeWalkthroughCaption(document.video.duration)}
						channelName={document.video.channelName}
						channelUrl={document.video.channelUrl}
						className="my-0"
						priority
						title={document.video.name}
						videoId={document.video.id}
					/>
				) : null}
			</ContentHero>

			{document.slug !== "contact" ? (
				<OnThisPage hiddenOnDesktop={isPost} items={pageJumps} />
			) : null}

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
						document.slug === "septic-solutions" ||
						isSepticWork(document.title)
					}
					place={answerPlace}
					quoteEmailReady={quoteEmailReady}
					work={
						document.slug === "septic-solutions"
							? "conventional and engineered septic installation, inspections, and drainfield repairs"
							: "plumbing and septic service"
					}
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

			{document.slug === "about-us" ? (
				<CompanyFacts quoteEmailReady={quoteEmailReady} />
			) : null}

			{document.slug === "testimonials" ? (
				<GoogleReviewInvite message="If we recently finished plumbing or septic work at your Santa Cruz County home, leave us a Google review." />
			) : null}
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
				<div className="surface-paper">
					<div className="article-wide-shell grid grid-cols-1 gap-16 pt-8 pb-[var(--space-section-y)] sm:pt-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
						<article className="measure-evidence min-w-0">
							{document.gallery?.length ? (
								<ContentGallery images={document.gallery} />
							) : null}
							{document.video ? (
								<>
									{videoIntro?.intro ? (
										<MarkdownContent
											anchorHeadings
											content={videoIntro.intro}
											demoteH1
										/>
									) : null}
									{videoIntro?.body ? (
										<MarkdownContent
											anchorHeadings
											content={videoIntro.body}
											demoteH1
										/>
									) : null}
								</>
							) : (
								<MarkdownContent
									anchorHeadings
									content={articleWithoutTranscript}
									demoteH1
								/>
							)}
							{transcript ? <ArticleTranscript content={transcript} /> : null}
							{articleAfterTranscript ? (
								<MarkdownContent
									anchorHeadings
									content={articleAfterTranscript}
									demoteH1
								/>
							) : null}
							{related ? (
								<GuideLocalLinks
									services={related.services}
									towns={related.towns}
								/>
							) : null}
						</article>
						<ArticleAside jumps={pageJumps} />
					</div>
				</div>
			) : (
				<article className="article-shell section-y">
					{document.gallery?.length ? (
						<ContentGallery images={document.gallery} />
					) : null}
					<MarkdownContent anchorHeadings content={articleBody} demoteH1 />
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

			{isPost &&
			leaksAndLogicEpisodes.some(
				(episode) => episode.slug === document.slug,
			) ? (
				<TipsSignupSlot
					pathname={`/${document.slug}`}
					searchParams={searchParams}
				/>
			) : null}

			{related ? <RelatedContentSectionsWithStats related={related} /> : null}
			<ContentConversionCta
				conversion={document.conversion}
				echoPromise={filmHero}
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
