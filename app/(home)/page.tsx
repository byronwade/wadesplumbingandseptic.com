import type { Metadata } from "next"
import dynamic from "next/dynamic"
import Link from "next/link"
import {
	ArrowUpRight,
	Fire,
	Handshake,
	HardHat,
	Home,
	Pipe,
	ShieldCheck,
	Wallet,
	Wrench,
	type IconComponent,
} from "@/components/icons"

import { AnswerFirst } from "@/components/answer-first"
import { HomeBelowFold } from "@/components/home-below-fold"
import { HomeHeroMedia } from "@/components/home-hero-media"
import { JsonLd } from "@/components/json-ld"
import { LeadActions } from "@/components/lead-actions"
import { getCollection } from "@/lib/content"
import {
	faqs,
	heroQuickLinks,
	heroStats,
	proofPoints,
} from "@/lib/home-content"
import { finderProblems, finderSpokes, finderTowns } from "@/lib/problem-finder"
import { coreServiceSlugs } from "@/lib/public-facts"
import { quoteEmailConfigured } from "@/lib/quote-request"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	faqPageJsonLd,
	listedServicesJsonLd,
} from "@/lib/seo"
import { siteConfig } from "@/lib/site"

const ProblemFinder = dynamic(() =>
	import("@/components/problem-finder").then((mod) => mod.ProblemFinder),
)

export const metadata: Metadata = buildPageMetadata({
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

const proofIcons: Record<(typeof proofPoints)[number]["icon"], IconComponent> =
	{
		shield: ShieldCheck,
		home: Home,
		wallet: Wallet,
		handshake: Handshake,
	}

export default async function HomePage() {
	const quoteEmailReady = quoteEmailConfigured()
	const catalog = await getCollection("services")
	const listedServices = coreServiceSlugs.flatMap((slug) => {
		const service = catalog.find(
			(entry) => entry.slug === slug && !entry.noindex,
		)
		return service
			? [
					{
						slug: service.slug,
						title: service.title,
						description: service.description,
					},
				]
			: []
	})

	return (
		<main id="main-content">
			{/*
			  Cinematic frame. Full-bleed work photograph sized to the visible
			  viewport, with the headline set at --type-cinematic and anchored low so
			  the picture carries the top of the frame and the type carries the
			  bottom. Structure follows the pattern used by Lightship and Locomotive:
			  minimal chrome, one oversized statement, credentials pinned to the
			  bottom edge as a hairline bar.

			  The photograph is the argument here, so it is not boxed or reduced to
			  texture. It holds still: one flat scrim keeps the type legible.
			*/}
			<section className="hero-cinematic">
				<div className="absolute inset-0 -z-20">
					<div className="relative size-full">
						<HomeHeroMedia />
					</div>
				</div>

				{/* Top line: where we are. */}
				<div className="container-shell relative flex items-start justify-between gap-6 pt-5 sm:pt-10">
					<p className="spec-label text-on-dark-muted">Santa Cruz County, CA</p>
					<p className="text-on-dark-subtle hidden text-xs sm:block">
						Family owned
					</p>
				</div>

				<div className="container-shell relative mt-auto pt-6 pb-4 sm:pt-10 sm:pb-10">
					{/*
					  Title and lead paint immediately. Entrance motion on first-screen
					  copy delayed LCP under mobile Lighthouse (~2s element render delay).
					*/}
					<h1 className="type-cinematic text-on-dark">
						Santa Cruz plumbing <br />
						<span className="text-primary-bright">and septic</span>
					</h1>

					<div className="mt-5 flex flex-col gap-5 sm:mt-8 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
						<p className="type-lead text-on-dark-muted max-w-md">
							Licensed plumbing and septic for Santa Cruz County homes and
							businesses. No sales pressure. Flat-rate pricing, quoted on site
							before work begins.
						</p>

						<div className="flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:flex-row sm:items-center lg:shrink-0">
							<LeadActions quoteArrow size="lg" />
						</div>
					</div>

					{/*
					  Intent shortcuts. Most visitors arrive with one job in mind, so
					  the four common ones are a tap away from the first screen rather
					  than behind the menu. Solid tint, no backdrop blur: blur over the
					  photo would repaint every scroll frame.

					  One column below 360px so labels such as "Water heaters" do not
					  wrap mid-word; two columns from 22.5rem (360px) up.
					*/}
					<nav
						aria-label="Popular services"
						className="mt-5 grid grid-cols-1 gap-2 min-[22.5rem]:grid-cols-2 sm:mt-10 sm:gap-3 lg:grid-cols-4"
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
										className="text-on-dark-subtle group-hover:text-on-dark ml-auto hidden size-4 shrink-0 self-start transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block"
									/>
								</Link>
							)
						})}
					</nav>
				</div>

				{/*
				  Credential bar on the bottom edge. Desktop only: on phones the
				  sticky call bar owns that edge, and the proof row under the hero
				  already repeats licence, pricing, and hours.
				*/}
				<div className="relative hidden bg-black/55 shadow-[inset_0_1px_0_oklch(1_0_0/0.1)] lg:block">
					<div className="container-shell flex items-center justify-between gap-6 py-3.5">
						<dl className="flex flex-wrap items-center gap-x-7 gap-y-1.5">
							{heroStats.map(({ label, value }) => (
								<div className="flex items-baseline gap-2" key={label}>
									<dt className="text-on-dark-subtle text-xs">{label}</dt>
									<dd className="text-on-dark text-[0.8125rem] font-medium tabular-nums">
										{value}
									</dd>
								</div>
							))}
						</dl>
					</div>
				</div>
			</section>

			{/*
			  Proof bar. Four confirmed facts, each with a copper mark and a one-line
			  detail, so the strip carries evidence rather than a row of slogans.
			  Spacing separates the columns; there are no dividing lines.
			*/}
			<section
				aria-label="Why homeowners call Wade's"
				className="bg-card border-border border-b"
			>
				<ul className="container-shell proof-bar">
					{proofPoints.map(({ title, detail, icon }) => {
						const Icon = proofIcons[icon]
						return (
							<li className="flex min-w-0 items-start gap-3" key={title}>
								<Icon
									aria-hidden="true"
									className="text-primary mt-0.5 size-5 shrink-0"
								/>
								<span className="min-w-0">
									<span className="block text-[0.9375rem] leading-tight font-semibold tracking-[-0.01em]">
										{title}
									</span>
									<span className="text-muted-foreground mt-1 block text-[0.8125rem] leading-snug">
										{detail}
									</span>
								</span>
							</li>
						)
					})}
				</ul>
			</section>

			<AnswerFirst
				includeSepticNote
				place={siteConfig.serviceArea}
				quoteEmailReady={quoteEmailReady}
				work="plumbing and septic service"
			/>

			<ProblemFinder
				problems={finderProblems}
				spokes={finderSpokes}
				towns={finderTowns}
			/>

			<HomeBelowFold />
			<JsonLd
				data={[
					faqPageJsonLd(faqs),
					breadcrumbJsonLd([{ name: "Home", path: "/" }]),
					listedServicesJsonLd(listedServices),
				]}
			/>
		</main>
	)
}
