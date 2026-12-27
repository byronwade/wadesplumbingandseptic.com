import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"
import {
	ArrowUpRight,
	Fire,
	HardHat,
	Pipe,
	Wrench,
	type IconComponent,
} from "@/components/icons"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"

export const Route = createFileRoute("/_site/")({
	head: () => seoHead(metadata),
	component: HomePage,
})

import { AnswerFirst } from "@/components/answer-first"
import { HomeBelowFold } from "@/components/home-below-fold"
import { HomeHeroMedia } from "@/components/home-hero-media"
import { JsonLd } from "@/components/json-ld"
import { LeadActions } from "@/components/lead-actions"
import { ProblemFinder } from "@/components/problem-finder"
import {
	faqs,
	heroQuickLinks,
	heroStats,
	proofPoints,
} from "@/lib/home-content"
import { finderProblems, finderTowns } from "@/lib/problem-finder"
import { quoteEmailConfigured } from "@/lib/quote-request"
import { breadcrumbJsonLd, buildPageMetadata, faqPageJsonLd } from "@/lib/seo"
import { siteConfig } from "@/lib/site"

export const metadata: PageMetadata = buildPageMetadata({
	title: "Santa Cruz Plumbing & Septic",
	description:
		"Licensed plumbing and septic for Santa Cruz County. Flat-rate pricing, quoted on site before work begins. Call 831.225.4344.",
	pathname: "/",
	image: "/images/locations/santa-cruz-redwoods.webp",
	eyebrow: "Family owned · Local crew",
})

const quickLinkIcons: Record<
	(typeof heroQuickLinks)[number]["icon"],
	IconComponent
> = {
	pipe: Pipe,
	fire: Fire,
	wrench: Wrench,
	hardhat: HardHat,
}

function HomePage() {
	const quoteEmailReady = quoteEmailConfigured()

	return (
		<main className="min-w-0" id="main-content">
			{/*
			  Full-bleed film-stage. The twilight redwood photograph spans the
			  entire first screen. Copy sits in the left column on a directional
			  Charcoal to Espresso scrim so the H1 stays legible while the
			  jobsite glow, string lights, and trees open up on the right.

			  Title and lead paint immediately. Entrance motion on first-screen
			  copy delayed LCP under mobile Lighthouse.
			*/}
			<section className="hero-cinematic">
				<div className="hero-cinematic-media">
					<HomeHeroMedia />
				</div>

				<div className="container-shell relative flex min-w-0 flex-1 flex-col justify-between gap-4 pt-5 pb-4 sm:gap-6 sm:pt-8 sm:pb-6 lg:pt-10 lg:pb-7">
					<div className="hero-cinematic-copy">
						<h1 className="text-on-dark">
							<span className="spec-label text-primary-bright mb-2.5 block tracking-normal sm:mb-4">
								Santa Cruz County Plumbing &amp; Septic
							</span>
							<span className="type-cinematic block">
								The Plumbers you can trust and rely on.
							</span>
						</h1>

						<p className="type-lead text-on-dark-muted mt-4 max-w-md sm:mt-5">
							Licensed plumbing and septic for Santa Cruz County homes and
							businesses. No sales pressure. Flat-rate pricing, quoted on site
							before work begins.
						</p>

						<div className="hero-cinematic-actions">
							<LeadActions
								actionClassName="w-full sm:w-auto"
								quoteArrow
								size="lg"
							/>
						</div>
					</div>

					{/*
					  Intent shortcuts. Most visitors arrive with one job in mind, so
					  the four common ones are a tap away from the first screen rather
					  than behind the menu.

					  One column below 360px so labels such as "Water heaters" do not
					  wrap mid-word; two columns from 22.5rem (360px) up.
					*/}
					<nav
						aria-label="Popular services"
						className="grid grid-cols-1 gap-2 min-[22.5rem]:grid-cols-2 sm:gap-3 lg:grid-cols-4"
					>
						{heroQuickLinks.map(({ label, detail, href, icon }) => {
							const Icon = quickLinkIcons[icon]
							return (
								<Link
									prefetch={false}
									className="hero-pick group"
									href={href}
									key={href}
								>
									<Icon
										aria-hidden="true"
										className="text-primary-bright size-6 shrink-0 sm:size-7"
									/>
									<span className="min-w-0">
										<span className="text-on-dark block text-[0.9375rem] leading-tight font-semibold sm:text-base">
											{label}
										</span>
										<span className="text-on-dark-subtle mt-1 hidden text-[0.8125rem] leading-snug sm:block">
											{detail}
										</span>
									</span>
									<ArrowUpRight
										aria-hidden="true"
										className="hero-pick-arrow"
									/>
								</Link>
							)
						})}
					</nav>
				</div>

				{/*
				  Credential bar on the bottom edge of the first screen. Desktop
				  only: on phones the sticky call bar owns that edge, and the proof
				  row under the hero already repeats licence, pricing, and hours.
				*/}
				<div className="hero-cinematic-spec hidden lg:block">
					<div className="container-shell">
						<dl>
							{heroStats.map(({ label, value }) => (
								<div key={label}>
									<dt className="text-on-dark-subtle">{label}</dt>
									<dd className="text-on-dark spec-nums">{value}</dd>
								</div>
							))}
						</dl>
					</div>
				</div>
			</section>

			<section
				aria-label="Why homeowners call Wade's"
				className="surface-paper"
			>
				<ul className="container-shell proof-bar">
					{proofPoints.map(({ title, detail }) => (
						<li className="min-w-0" key={title}>
							<span className="block text-[0.9375rem] leading-tight font-semibold tracking-[-0.01em]">
								{title}
							</span>
							<span className="text-muted-foreground spec-nums mt-1 block text-[0.8125rem] leading-snug">
								{detail}
							</span>
						</li>
					))}
				</ul>
			</section>

			<ProblemFinder problems={finderProblems} towns={finderTowns} />

			<AnswerFirst
				boxed={false}
				className="border-0"
				includeSepticNote
				place={siteConfig.serviceArea}
				quoteEmailReady={quoteEmailReady}
				work="plumbing and septic service"
			/>

			<HomeBelowFold />
			<JsonLd
				data={[
					faqPageJsonLd(faqs),
					breadcrumbJsonLd([{ name: "Home", path: "/" }]),
				]}
			/>
		</main>
	)
}
