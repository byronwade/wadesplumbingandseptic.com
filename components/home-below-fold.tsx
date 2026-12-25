import type { Route } from "next"
import Link from "next/link"
import { ArrowRight, Clock, Mail, MapPinned } from "@/components/icons"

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
	craftCloseups,
	craftDetails,
	craftFeature,
	crewPhoto,
	faqs,
	localAtmosphere,
	serviceGroups,
	trustedBrands,
} from "@/lib/home-content"
import { locationsByCounty, serviceAreaCountyOrder } from "@/lib/service-areas"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

function PhotoFigure({
	src,
	alt,
	caption,
	frameClassName,
	className,
}: {
	src: string
	alt: string
	caption: string
	frameClassName: string
	className?: string
}) {
	return (
		<figure className={cn("scene-reveal", className)}>
			<div className={cn("photo-frame", frameClassName)}>
				<LocalImage
					alt={alt}
					className="object-cover"
					fill
					preferNarrow
					src={src}
				/>
			</div>
			<figcaption className="photo-caption">{caption}</figcaption>
		</figure>
	)
}

export function HomeBelowFold() {
	return (
		<>
			<section className="surface-espresso section-y section-defer overflow-hidden">
				<div className="container-shell">
					<div className="section-head scene-reveal max-w-2xl">
						<h2 className="type-display text-on-dark">
							Craftsmanship from the Wade&apos;s crew.
						</h2>
						<p className="type-lead text-on-dark-muted">
							Engineered septic installations, excavation, controls, and
							finished plumbing on Santa Cruz County properties.
						</p>
					</div>

					<div className="craft-stage mt-[var(--space-block)]">
						<PhotoFigure
							alt={craftFeature.alt}
							caption={craftFeature.caption}
							className="craft-feature"
							frameClassName="aspect-3/4"
							src={craftFeature.src}
						/>
						<div className="craft-details">
							{craftDetails.map((image) => (
								<PhotoFigure
									alt={image.alt}
									caption={image.caption}
									frameClassName="aspect-4/5"
									key={image.src}
									src={image.src}
								/>
							))}
						</div>
					</div>

					<div className="craft-crew mt-[var(--space-grid)] lg:mt-6">
						<PhotoFigure
							alt={crewPhoto.alt}
							caption={crewPhoto.caption}
							frameClassName="aspect-4/3"
							src={crewPhoto.src}
						/>
						<aside className="craft-crew-note scene-reveal">
							<h3 className="type-subtitle text-on-dark">
								The shop and the license.
							</h3>
							<dl>
								<div>
									<dt>Shop</dt>
									<dd>{siteConfig.address.display}</dd>
								</div>
								<div>
									<dt>License</dt>
									<dd>{`CSLB #${siteConfig.licenseNumber} (${siteConfig.licenseClassifications
										.map((item) => item.code)
										.join(" and ")})`}</dd>
								</div>
								<div>
									<dt>Pricing</dt>
									<dd>
										Flat-rate quotes, set before work starts. No sales pressure.
									</dd>
								</div>
							</dl>
						</aside>
					</div>

					<div className="craft-closeups mt-[var(--space-grid)] lg:mt-6">
						{craftCloseups.map((image) => (
							<PhotoFigure
								alt={image.alt}
								caption={image.caption}
								frameClassName="aspect-4/5"
								key={image.src}
								src={image.src}
							/>
						))}
					</div>
				</div>
			</section>

			<section className="section-y surface-paper section-defer">
				<div className="container-shell">
					<div className="section-head scene-reveal max-w-2xl">
						<h2 className="type-headline">Plumbing and septic services</h2>
						<p className="type-lead">
							Licensed plumbing and septic work for homes and businesses. Quoted
							on site before we start.
						</p>
					</div>

					<div className="service-index mt-[var(--space-block)]">
						{serviceGroups.map((group, index) => (
							<article className="scene-reveal" key={group.title}>
								<Link
									prefetch={false}
									className={cn(
										"service-index-row",
										index % 2 === 1 && "service-index-row-flip",
									)}
									href={group.href as Route}
								>
									<div className="service-index-media">
										<div className="photo-frame aspect-16/10">
											<LocalImage
												alt=""
												className="object-cover"
												fill
												preferNarrow
												src={group.image}
											/>
										</div>
									</div>
									<div className="service-index-copy">
										<h3 className="type-title">{group.title}</h3>
										<p className="type-lead mt-4 max-w-prose">
											{group.description}
										</p>
										<ul className="service-index-offerings">
											{group.items.map((item) => (
												<li key={item}>{item}</li>
											))}
										</ul>
										<span className="service-index-link">
											{group.linkLabel}
											<ArrowRight aria-hidden="true" />
										</span>
									</div>
								</Link>
							</article>
						))}
					</div>

					<div className="scene-reveal mt-[var(--space-block)]">
						<Link
							prefetch={false}
							className={cn(
								buttonVariants({ variant: "outline", size: "lg", wrap: true }),
								"w-full sm:w-auto",
							)}
							href="/services"
						>
							View all services
							<ArrowRight aria-hidden="true" />
						</Link>
					</div>
				</div>
			</section>

			{/*
			  Service area. Every town links to its own page, so the homepage
			  states the coverage in plain HTML for people, crawlers, and AI
			  assistants alike, and passes link weight to the local pages.
			*/}
			<section className="section-y surface-sand section-defer">
				<div className="container-shell">
					<div className="local-intro">
						<div className="scene-reveal max-w-xl">
							<div className="section-head">
								<h2 className="type-title">Local to Santa Cruz County.</h2>
								<p className="type-lead">
									Our crew works across Santa Cruz County, selected Los Gatos
									and Saratoga foothill addresses, and selected Las Lomas
									addresses. Not sure about your address? Call and ask.
								</p>
							</div>
							<Link
								prefetch={false}
								className={cn(
									buttonVariants({
										variant: "outline",
										size: "lg",
										wrap: true,
									}),
									"mt-8 w-full sm:w-auto",
								)}
								href="/service-areas"
							>
								<MapPinned aria-hidden="true" />
								See the service area map
							</Link>
						</div>
						<figure className="scene-reveal local-atmosphere">
							<div className="photo-frame aspect-4/3">
								<LocalImage
									alt={localAtmosphere.alt}
									className="object-cover"
									fill
									preferNarrow
									src={localAtmosphere.src}
								/>
							</div>
							<figcaption className="photo-caption">
								{localAtmosphere.caption}
							</figcaption>
						</figure>
					</div>

					<div className="scene-reveal local-map mt-[var(--space-block)]">
						<ServiceAreasMapLazy />
					</div>

					<div className="town-index mt-[var(--space-block)]">
						{serviceAreaCountyOrder.map((county) => (
							<div className="scene-reveal" key={county}>
								<h3 className="text-muted-foreground text-xs font-medium">
									{county}
								</h3>
								<ul className="town-list mt-3">
									{locationsByCounty(county).map((town) => (
										<li key={town.slug}>
											<Link
												prefetch={false}
												className="town-link"
												href={town.href as Route}
											>
												{town.name}
											</Link>
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="section-y surface-paper section-defer">
				<div className="container-shell grid grid-cols-1 items-start gap-[var(--space-block)] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
					<div className="section-head scene-reveal">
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
						<div className="review-note mt-8">
							<h3 className="type-subtitle">Leave us a Google review</h3>
							<p className="text-muted-foreground mt-3 max-w-prose text-[0.9375rem] leading-relaxed">
								If we recently finished plumbing or septic work at your home,
								the most helpful place to share how the job went is Google. You
								can also read reviews on our Google listing. We do not publish
								star ratings or review counts on this site.
							</p>
							<div className="mt-5 flex flex-col items-start gap-3">
								<GoogleReviewButton />
								<a
									className="text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2"
									href={siteConfig.googleBusinessUrl}
								>
									Read reviews on Google
								</a>
							</div>
						</div>
					</div>
					<div className="scene-reveal">
						<HomeFaq className="faq-list-editorial" faqs={faqs} />
					</div>
				</div>

				<div className="container-shell scene-reveal mt-[var(--space-block)]">
					<p className="text-muted-foreground text-sm">
						Equipment from Bradford White, Navien, Kohler, Grohe, and Grundfos.
					</p>
					<div className="partner-line mt-6">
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

			<section className="surface-cta section-y relative">
				<div className="container-shell relative grid grid-cols-1 items-center gap-[var(--space-block)] lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-16">
					<div className="section-head scene-reveal max-w-2xl min-w-0">
						<h2 className="type-headline text-on-dark">
							A flat-rate quote, before any work begins.
						</h2>
						<p className="type-lead text-on-dark-muted text-pretty">
							Call or request a free quote. We explain the options with no
							pressure. The price is set before you decide.
						</p>
					</div>
					<div className="scene-reveal min-w-0">
						<p className="text-on-dark-subtle text-xs">Call the office</p>
						<ProtectedContactLink
							ariaLabel={`Call ${contactInfo.phoneDisplay}`}
							className="close-phone text-primary-bright hover:text-on-dark spec-nums mt-3"
							kind="phone"
						>
							{contactInfo.phoneDisplay}
						</ProtectedContactLink>
						<ul className="text-on-dark-muted mt-6 space-y-2.5 text-sm">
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
						<FreeQuoteButton arrow className="mt-8 w-full sm:w-auto" />
					</div>
				</div>
			</section>
		</>
	)
}
