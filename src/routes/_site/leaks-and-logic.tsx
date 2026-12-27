import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"

export const Route = createFileRoute("/_site/leaks-and-logic")({
	head: () => seoHead(metadata),
	validateSearch: (search: Record<string, unknown>) => ({
		tips: asSearchString(search.tips),
	}),
	component: LeaksAndLogicPage,
})

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { JsonLd } from "@/components/json-ld"
import { QuickReferenceStack } from "@/components/quick-reference"
import { TipsSignupSlot } from "@/components/tips-signup-slot"
import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicChannel,
	leaksAndLogicEpisodes,
	leaksAndLogicHub,
	leaksAndLogicEpisodePath,
	leaksAndLogicThumbnailUrl,
	leaksAndLogicWatchUrl,
} from "@/lib/leaks-and-logic"
import { leaksAndLogicHubQuickFacts } from "@/lib/quick-reference"
import {
	absoluteUrl,
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
	founderPersonId,
	founderPersonJsonLd,
} from "@/lib/seo"

export const metadata: PageMetadata = buildPageMetadata({
	title: leaksAndLogicHub.title,
	description: leaksAndLogicHub.description,
	pathname: LEAKS_AND_LOGIC_PATH,
	image: "/images/team/byron-working.webp",
	eyebrow: leaksAndLogicHub.eyebrow,
})

function LeaksAndLogicPage() {
	const searchParams = Route.useSearch()
	return (
		<main id="main-content">
			<ContentHero
				breadcrumbs={[
					{ label: "Home", href: "/" },
					{ label: leaksAndLogicHub.title },
				]}
				description={leaksAndLogicHub.description}
				eyebrow={leaksAndLogicHub.eyebrow}
				image="/images/team/byron-working.webp"
				imageAlt="Plumber Byron Wade on a residential job"
				title={leaksAndLogicHub.title}
				variant="index"
			/>

			<section
				aria-labelledby="leaks-and-logic-videos-heading"
				className="surface-paper py-[var(--space-section-y)]"
			>
				<div className="container-shell">
					<h2 className="type-title" id="leaks-and-logic-videos-heading">
						Videos and matching guides
					</h2>
					<p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed">
						Each card is a Leaks & Logic walkthrough by plumber Byron Wade. The
						thumbnail loads from YouTube. The article is the written version on
						this site. Watch on the{" "}
						<a
							className="text-link font-semibold"
							href={leaksAndLogicChannel.url}
							rel="noreferrer"
							target="_blank"
						>
							{leaksAndLogicChannel.name} channel
						</a>
						.
					</p>
					<ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
						{leaksAndLogicEpisodes.map((episode) => {
							const articleHref = leaksAndLogicEpisodePath(episode.slug)
							const watchUrl = leaksAndLogicWatchUrl(episode.video.id)
							const thumb = leaksAndLogicThumbnailUrl(episode.video.id)
							return (
								<li key={episode.slug}>
									<article className="explore-tile bg-card flex h-full min-w-0 flex-col overflow-hidden rounded-lg">
										<a
											className="relative block aspect-video bg-black"
											href={watchUrl}
											rel="noreferrer"
											target="_blank"
										>
											{/* Native img: i.ytimg.com thumbnail, no next/image or third-party JS. */}
											<img
												alt={`${episode.video.name} video thumbnail`}
												className="absolute inset-0 h-full w-full object-cover"
												decoding="async"
												height={720}
												loading="lazy"
												src={thumb}
												width={1280}
											/>
											<span
												aria-hidden="true"
												className="absolute inset-0 grid place-items-center"
											>
												<span className="youtube-lite-play">
													<span className="youtube-lite-play-icon" />
												</span>
											</span>
										</a>
										<div className="flex min-w-0 flex-1 flex-col gap-3 p-[min(1.25rem,20px)]">
											<h3 className="type-title text-lg">
												<Link
													prefetch={false}
													className="text-link"
													href={articleHref}
												>
													{episode.articleTitle}
												</Link>
											</h3>
											<p className="text-muted-foreground text-sm leading-relaxed">
												{episode.summary}
											</p>
											<p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
												<Link
													prefetch={false}
													className="text-link inline-flex min-h-11 items-center font-semibold"
													href={articleHref}
												>
													Read the guide
												</Link>
												<a
													className="text-link inline-flex min-h-11 items-center font-semibold"
													href={watchUrl}
													rel="noreferrer"
													target="_blank"
												>
													Watch on YouTube
												</a>
											</p>
										</div>
									</article>
								</li>
							)
						})}
					</ul>
				</div>
			</section>

			<QuickReferenceStack
				blocks={leaksAndLogicHubQuickFacts}
				heading="Quick reference"
				intro="Citeable facts from the six Leaks & Logic video articles. General information only. Lawsuit claims stay attributed allegations."
			/>

			<TipsSignupSlot
				pathname={LEAKS_AND_LOGIC_PATH}
				searchParams={searchParams}
			/>
			<ContactCta title="Have a plumbing or septic question?" />
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: leaksAndLogicHub.title,
						description: leaksAndLogicHub.description,
						pathname: LEAKS_AND_LOGIC_PATH,
						creator: { "@id": founderPersonId },
						items: leaksAndLogicEpisodes.map((episode) => {
							const path = leaksAndLogicEpisodePath(episode.slug)
							const articleUrl = absoluteUrl(path)
							return {
								name: episode.articleTitle,
								path,
								item: {
									"@id": `${articleUrl}#article`,
									url: articleUrl,
									name: episode.articleTitle,
									video: { "@id": `${articleUrl}#video` },
								},
							}
						}),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: leaksAndLogicHub.title, path: LEAKS_AND_LOGIC_PATH },
					]),
					founderPersonJsonLd(),
				]}
			/>
		</main>
	)
}
