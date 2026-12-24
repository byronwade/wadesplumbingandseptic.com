import type { Route } from "next"
import Link from "next/link"
import { ArrowRight, Clock, Mail, MapPin, MapPinned } from "@/components/icons"

import { FreeQuoteButton } from "@/components/free-quote-button"
import { GoogleReviewButton } from "@/components/google-reviews"
import { HomeFaq } from "@/components/home-faq"
import { LocalImage } from "@/components/local-image"
import {
	EmailAddress,
	ProtectedContactLink,
} from "@/components/protected-contact"
import { ServiceAreasMapLazy } from "@/components/service-areas-map-lazy"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import {
	faqs,
	serviceGroups,
	trustedBrands,
	workGallery,
} from "@/lib/home-content"
import { locationsByCounty, serviceAreaCountyOrder } from "@/lib/service-areas"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

export function HomeBelowFold() {
	return (
		<>
			<section className="surface-espresso section-y section-defer overflow-hidden">
				<div className="container-shell">
					<div className="section-head-row scene-reveal">
						<div className="section-head max-w-2xl">
							<p className="spec-label">Field work</p>
							<h2 className="type-title text-on-dark">
								Craftsmanship from the Wade&apos;s crew.
							</h2>
							<p className="type-lead text-on-dark-muted">
								Engineered septic installations, excavation, controls, and
								finished plumbing on Santa Cruz County properties.
							</p>
						</div>
						<FreeQuoteButton arrow className="w-full shrink-0 sm:w-auto" />
					</div>
					<div
						aria-label="Project photos"
						className="snap-rail mt-[var(--space-block)]"
						role="region"
						tabIndex={0}
					>
						{workGallery.map((image) => (
							<figure className="scene-reveal" key={image.src}>
								<div className="card-cinematic">
									<div className="card-cinematic-media aspect-4/5">
										<LocalImage
											alt={image.alt}
											className="object-cover"
											fill
											preferNarrow
											src={image.src}
										/>
									</div>
									<figcaption className="card-cinematic-caption text-sm font-semibold">
										{image.caption}
									</figcaption>
								</div>
							</figure>
						))}
					</div>
				</div>
			</section>

			<section className="section-y surface-paper section-defer">
				<div className="container-shell">
					<div className="section-head-row scene-reveal">
						<div className="section-head max-w-2xl">
							<p className="spec-label">What we do</p>
							<h2 className="type-title">Plumbing and septic services</h2>
							<p className="type-lead">
								Licensed plumbing and septic work for homes and businesses.
								Quoted on site before we start.
							</p>
						</div>
						<Link
							prefetch={false}
							className={cn(
								buttonVariants({ variant: "outline", size: "lg", wrap: true }),
								"w-full shrink-0 sm:w-auto",
							)}
							href="/services"
						>
							View all services
							<ArrowRight aria-hidden="true" />
						</Link>
					</div>

					<div
						aria-label="Service groups"
						className="snap-rail service-rail mt-[var(--space-block)]"
						role="region"
						tabIndex={0}
					>
						{serviceGroups.map((group) => (
							<article
								className="service-group-card scene-reveal"
								key={group.title}
							>
								<Link
									prefetch={false}
									className="relative block"
									href={group.href as Route}
								>
									<div className="service-group-card-media">
										<LocalImage
											alt=""
											className="object-cover"
											fill
											preferNarrow
											src={group.image}
										/>
										<div className="service-group-card-title">
											<h3>{group.title}</h3>
											<p className="text-on-dark-muted mt-2 text-sm font-normal tracking-normal">
												{group.description}
											</p>
										</div>
									</div>
								</Link>
							</article>
						))}
					</div>
				</div>
			</section>

			{/*
			  Service area. Every town links to its own page, so the homepage
			  states the coverage in plain HTML for people, crawlers, and AI
			  assistants alike, and passes link weight to the local pages.
			*/}
			<section className="section-y surface-sand section-defer">
				<div className="container-shell grid grid-cols-1 gap-[var(--space-block)] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
					<div className="section-head scene-reveal">
						<p className="spec-label">Service area</p>
						<h2 className="type-title">Local to Santa Cruz County.</h2>
						<p className="type-lead">
							Our crew works across Santa Cruz County, selected Los Gatos and
							Saratoga foothill addresses, and selected Las Lomas addresses. Not
							sure about your address? Call and ask.
						</p>
						<Link
							prefetch={false}
							className={cn(
								buttonVariants({ variant: "outline", size: "lg", wrap: true }),
								"w-full sm:w-auto",
							)}
							href="/service-areas"
						>
							<MapPinned aria-hidden="true" />
							See the service area map
						</Link>
					</div>
					<div className="grid gap-8">
						<div className="scene-reveal overflow-hidden rounded-lg shadow-[var(--hairline-all)]">
							<ServiceAreasMapLazy />
						</div>
						{serviceAreaCountyOrder.map((county) => (
							<div className="scene-reveal" key={county}>
								<h3 className="text-muted-foreground text-xs font-medium">
									{county}
								</h3>
								<ul className="town-grid mt-4">
									{locationsByCounty(county).map((town) => (
										<li key={town.slug}>
											<Link
												prefetch={false}
												className="town-link"
												href={town.href as Route}
											>
												<MapPin
													aria-hidden="true"
													className="text-primary size-4 shrink-0"
												/>
												<span className="min-w-0">{town.name}</span>
											</Link>
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="surface-paper section-y-tight section-defer">
				<div className="container-shell scene-reveal">
					<p className="spec-label spec-label-center">
						Trusted equipment partners
					</p>
					<div className="mt-10 grid grid-cols-2 items-center gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
						{trustedBrands.map((brand) => (
							<div className="brand-logo-tile" key={brand.src}>
								{/* Brand wordmarks are already small SVGs/PNGs. */}
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									alt={brand.alt}
									className="max-h-8 w-auto max-w-[7.5rem] object-contain object-center"
									decoding="async"
									height={brand.height}
									loading="lazy"
									src={brand.src}
									width={brand.width}
								/>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="section-y surface-sand section-defer">
				<div className="container-shell grid grid-cols-1 items-start gap-[var(--space-block)] lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
					<div className="section-head scene-reveal">
						<p className="spec-label">Frequently asked</p>
						<h2 className="type-title">
							Straight answers to common questions.
						</h2>
						<p className="type-lead">
							Do not see your question? Call{" "}
							<a className="text-link" href={contactInfo.phoneHref}>
								{contactInfo.phoneDisplay}
							</a>{" "}
							or email{" "}
							<a className="text-link" href={contactInfo.emailHref}>
								{contactInfo.email}
							</a>
							.
						</p>
						<div className="surface-espresso mt-8 rounded-xl px-[min(1.75rem,28px)] py-8 sm:px-[min(2.5rem,40px)]">
							<p className="spec-label">Google reviews</p>
							<h3 className="type-subtitle text-on-dark mt-6">
								Leave us a Google review
							</h3>
							<p className="text-on-dark-muted mt-4 max-w-prose text-[0.9375rem] leading-relaxed">
								If we recently finished plumbing or septic work at your home,
								the most helpful place to share how the job went is Google. You
								can also read reviews on our Google listing. We do not publish
								star ratings or review counts on this site.
							</p>
							<div className="mt-8 flex flex-col items-start gap-3">
								<GoogleReviewButton onDark />
								<a
									className="text-on-dark focus-visible:ring-ring inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2"
									href={siteConfig.googleBusinessUrl}
								>
									Read reviews on Google
								</a>
							</div>
						</div>
					</div>
					<div className="scene-reveal">
						<HomeFaq faqs={faqs} />
					</div>
				</div>
			</section>

			<section className="surface-cta section-y relative">
				<div className="container-shell relative grid grid-cols-1 items-center gap-[var(--space-block)] lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-16">
					<div className="section-head scene-reveal max-w-2xl min-w-0">
						<p className="spec-label">Wade&apos;s Plumbing &amp; Septic</p>
						<h2 className="type-headline text-on-dark">
							{siteConfig.brandPromise}.
						</h2>
						<p className="type-lead text-on-dark-muted text-pretty">
							Call or request a free quote. We explain the options with no
							pressure. The price is set before any work begins.
						</p>
					</div>
					<div className="surface-float scene-reveal min-w-0 rounded-xl p-[min(1.75rem,28px)] sm:p-8">
						<p className="text-on-dark-subtle text-xs">Call the office</p>
						<ProtectedContactLink
							ariaLabel={`Call ${contactInfo.phoneDisplay}`}
							className="font-display text-primary-bright hover:text-on-dark spec-nums mt-2 inline-flex min-h-11 items-center text-[clamp(2rem,5vw,2.75rem)] leading-none font-semibold tracking-[-0.03em] [overflow-wrap:anywhere] transition-colors"
							kind="phone"
						>
							{contactInfo.phoneDisplay}
						</ProtectedContactLink>
						<ul className="text-on-dark-muted mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm">
							<li className="flex items-start gap-3">
								<Clock
									aria-hidden="true"
									className="text-primary-bright mt-0.5 size-4 shrink-0"
								/>
								<span>{contactInfo.hours}</span>
							</li>
							<li className="flex items-start gap-3">
								<Mail
									aria-hidden="true"
									className="text-primary-bright mt-0.5 size-4 shrink-0"
								/>
								<ProtectedContactLink
									className="hover:text-on-dark min-w-0 [overflow-wrap:anywhere] transition-colors"
									kind="email"
								>
									<EmailAddress />
								</ProtectedContactLink>
							</li>
						</ul>
						<FreeQuoteButton arrow className="mt-6 w-full" />
					</div>
				</div>
			</section>
		</>
	)
}
