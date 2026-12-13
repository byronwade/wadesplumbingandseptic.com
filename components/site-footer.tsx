import type { Route } from "next"
import Link from "next/link"

import { BrandMark } from "@/components/brand-mark"
import { CompanyLogo } from "@/components/company-logos"
import { FreeQuoteButton } from "@/components/free-quote-button"
import { GoogleReviewButton } from "@/components/google-reviews"
import { serviceAreaLocations } from "@/lib/service-areas"
import { companyNavigation, resourceNavigation, siteConfig } from "@/lib/site"

const serviceLinks = [
	{ href: "/service-offerings/drain-cleaning", label: "Drain Cleaning" },
	{ href: "/service-offerings/leak-detection", label: "Leak Detection" },
	{
		href: "/service-offerings/pipe-repair-and-replacement",
		label: "Pipe Repair and Repiping",
	},
	{
		href: "/service-offerings/water-heater-installation",
		label: "Water Heaters",
	},
	{
		href: "/service-offerings/tankless-water-heater-installation",
		label: "Tankless Water Heaters",
	},
	{
		href: "/service-offerings/sewer-camera-inspection",
		label: "Sewer Camera Inspection",
	},
	{
		href: "/service-offerings/septic-tank-inspection-and-assessment",
		label: "Septic Inspections",
	},
	{
		href: "/service-offerings/engineered-septic-system-installation",
		label: "Engineered Septic Systems",
	},
	{ href: "/services", label: "All Services" },
]

/* Featured towns (the labeled map markers), plus the Ben Lomond office town. */
const areaLinks = [
	...serviceAreaLocations
		.filter((location) => location.featured || location.slug === "ben-lomond")
		.map(({ href, name }) => ({ href, label: name })),
	{ href: "/service-areas", label: "All Service Areas" },
]

const socialLinks = [
	{ href: siteConfig.social.facebook, label: "Facebook", logo: "facebook" },
	{ href: siteConfig.social.linkedin, label: "LinkedIn", logo: "linkedin" },
	{ href: siteConfig.social.instagram, label: "Instagram", logo: "instagram" },
] as const

export function SiteFooter() {
	return (
		<footer className="bg-ink text-on-dark">
			{/*
			  No Call strip here. Page-level ContactCta / conversion bands already
			  offer Call + hours; stacking another dial bar on the footer reads as
			  two identical CTAs back-to-back.
			*/}
			<div className="container-shell py-[var(--space-section-y-tight)]">
				{/* Link columns pair up on phones; the brand block spans the row. */}
				<div className="grid grid-cols-[repeat(auto-fit,minmax(min(9.5rem,100%),1fr))] gap-x-6 gap-y-[var(--space-block)] [overflow-wrap:anywhere] sm:grid-cols-2 sm:gap-x-[var(--space-block)] lg:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))]">
					<div className="col-span-full sm:col-span-2 lg:col-span-1">
						<Link
							prefetch={false}
							aria-label="Wade's Plumbing & Septic home"
							className="flex items-center gap-3"
							href="/"
						>
							<BrandMark className="size-11 shrink-0 rounded-md" size={44} />
							<span>
								<span className="font-display block text-lg leading-tight font-semibold tracking-[-0.03em]">
									Wade&apos;s Plumbing
								</span>
								<span className="text-primary-bright mt-1 block text-xs leading-none font-medium">
									&amp; Septic
								</span>
							</span>
						</Link>
						<p className="text-on-dark-muted mt-5 max-w-xs text-sm leading-relaxed">
							{siteConfig.description}
						</p>
						<p className="text-on-dark-muted mt-4 max-w-xs text-sm leading-relaxed">
							{siteConfig.address.display}
						</p>
						<p className="text-on-dark-muted mt-2 max-w-xs text-sm leading-relaxed">
							<a
								className="hover:text-on-dark inline-flex min-h-11 items-center whitespace-nowrap underline decoration-white/30 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-white"
								href={siteConfig.phoneHref}
							>
								{siteConfig.phone}
							</a>
						</p>
						<p className="text-on-dark-muted mt-2 max-w-xs text-sm leading-relaxed">
							{siteConfig.hours}
						</p>
						<p className="text-on-dark-subtle mt-4 font-mono text-xs tracking-[0.06em]">
							{siteConfig.licenses}
						</p>
						<div className="mt-5 flex flex-col items-start gap-2">
							<FreeQuoteButton size="lg" />
							<GoogleReviewButton onDark />
							<a
								className="hover:text-on-dark inline-flex min-h-11 items-center rounded-sm text-sm underline decoration-white/30 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-white"
								href={siteConfig.googleBusinessUrl}
							>
								Find us on Google
							</a>
						</div>
						<div className="mt-6 flex gap-2">
							{socialLinks.map((item) => (
								<a
									aria-label={item.label}
									className="focus-visible:ring-ring grid size-11 place-items-center rounded-md bg-white/8 opacity-80 transition-opacity outline-none hover:opacity-100 focus-visible:ring-2"
									href={item.href}
									key={item.label}
									rel="noopener noreferrer"
									target="_blank"
								>
									<CompanyLogo className="size-5" name={item.logo} />
								</a>
							))}
						</div>
					</div>

					<FooterColumn links={serviceLinks} title="Services" />
					<FooterColumn links={areaLinks} title="Service Areas" />
					<FooterColumn links={companyNavigation} title="Company" />
					<FooterColumn links={resourceNavigation} title="Resources" />
				</div>

				<div className="text-on-dark-subtle mt-[var(--space-block)] flex flex-col gap-4 border-t border-white/10 pt-7 text-xs sm:flex-row sm:items-center sm:justify-between">
					<p>© 2026 Wade&apos;s Plumbing &amp; Septic. All rights reserved.</p>
					<div className="flex flex-wrap gap-x-6 gap-y-2">
						<Link
							prefetch={false}
							className="hover:text-on-dark inline-flex min-h-11 items-center transition-colors"
							href="/privacy-policy"
						>
							Privacy Policy
						</Link>
						<Link
							prefetch={false}
							className="hover:text-on-dark inline-flex min-h-11 items-center transition-colors"
							href="/terms-of-service"
						>
							Terms
						</Link>
						<Link
							prefetch={false}
							className="hover:text-on-dark inline-flex min-h-11 items-center transition-colors"
							href="/sitemap.xml"
						>
							Sitemap
						</Link>
					</div>
				</div>
			</div>

			<div className="footer-credit relative overflow-hidden">
				<div className="container-shell relative flex flex-col items-center gap-3 py-8 text-center sm:gap-3.5 sm:py-10">
					<p className="text-primary-bright/90 text-xs font-medium">
						Also a tech company
					</p>
					<p className="text-on-dark/78 max-w-[22rem] text-[0.9375rem] leading-snug text-pretty sm:max-w-lg sm:text-base sm:leading-relaxed">
						Wade&apos;s Plumbing &amp; Septic and Wade&apos;s Inc. were
						developed and designed by{" "}
						<a
							className="hover:text-primary-bright hover:decoration-primary-bright/50 text-on-dark font-semibold underline decoration-white/25 underline-offset-[0.2em] transition-colors"
							href="https://byronwade.com"
							rel="noopener noreferrer"
							target="_blank"
						>
							Byron Wade
						</a>
					</p>
					<p className="text-on-dark/55 flex flex-wrap items-center justify-center gap-2 text-xs">
						<span>Made with 🩷</span>
						<span aria-hidden="true" className="text-on-dark/20">
							·
						</span>
						<a
							className="hover:text-on-dark transition-colors"
							href="https://byronwade.com"
							rel="noopener noreferrer"
							target="_blank"
						>
							byronwade.com
						</a>
					</p>
				</div>
			</div>
		</footer>
	)
}

function FooterColumn({
	title,
	links,
}: {
	title: string
	links: ReadonlyArray<{ href: string; label: string }>
}) {
	return (
		<div>
			<h2 className="spec-label text-primary-bright">{title}</h2>
			<ul className="text-on-dark-muted mt-3 text-sm">
				{links.map((link) => (
					<li key={link.href}>
						<Link
							prefetch={false}
							className="footer-a"
							href={link.href as Route}
						>
							{link.label}
						</Link>
					</li>
				))}
			</ul>
		</div>
	)
}
