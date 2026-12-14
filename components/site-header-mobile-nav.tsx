import type { Route } from "next"
import Link from "next/link"

import { BrandMark } from "@/components/brand-mark"
import { CallButton } from "@/components/call-button"
import { Menu } from "@/components/chrome-icons"
import { FreeQuoteButton } from "@/components/free-quote-button"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import {
	companyNavLinks,
	midNavLinks,
	serviceMegaHighlights,
	serviceNavLinks,
	type NavLink,
} from "@/lib/navigation"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

function MobileNavLink({
	href,
	label,
	compact = false,
}: NavLink & { compact?: boolean }) {
	return (
		<Link
			prefetch={false}
			className={cn(
				"hover:bg-muted focus-visible:ring-ring flex min-h-11 flex-col justify-center rounded-md px-3 transition-colors outline-none focus-visible:ring-2",
				compact ? "py-2" : "py-2.5",
			)}
			href={href as Route}
		>
			<span
				className={cn(
					"text-foreground block font-semibold tracking-[-0.02em]",
					compact ? "text-[0.9375rem]" : "text-base",
				)}
			>
				{label}
			</span>
		</Link>
	)
}

const mobilePrimaryLinks: NavLink[] = [
	{ href: "/", label: "Home" },
	{ href: "/services", label: "Services" },
	...midNavLinks,
	{ href: "/contact", label: "Contact" },
]

const mobileCompanyLinks = companyNavLinks.filter(
	(item) => item.href !== "/contact",
)

/**
 * Server-rendered phone menu. A native details/summary drawer needs no React
 * island; the previous Radix sheet pulled dialog JS into every first load
 * once the hamburger was a client button.
 */
export function SiteHeaderMobileNav() {
	return (
		<details className="header-mobile-nav @min-[64rem]/header:hidden">
			<summary
				aria-label="Open main menu"
				className={cn(
					buttonVariants({ variant: "ghost", size: "icon" }),
					"hover:text-primary-bright focus-visible:ring-offset-ink text-on-dark size-[44px] cursor-pointer hover:bg-transparent [&_svg]:size-[16px]",
				)}
			>
				<Menu aria-hidden="true" className="size-5" />
			</summary>
			<div
				aria-hidden="true"
				className="header-mobile-scrim"
				data-close-mobile-nav
			></div>
			<div className="header-mobile-panel bg-card">
				<div className="relative shrink-0 px-5 py-4 pr-14 shadow-[inset_0_-1px_0_0_var(--border)]">
					<div className="flex items-center gap-3">
						<BrandMark className="size-9 rounded-md" size={36} />
						<div>
							<p className="text-base font-semibold">
								Wade&apos;s Plumbing &amp; Septic
							</p>
							<p className="text-muted-foreground text-xs">
								{siteConfig.hours}
							</p>
						</div>
					</div>
					<button
						aria-label="Close main menu"
						className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring absolute top-4 right-4 grid size-11 place-items-center rounded-md text-2xl leading-none transition-colors focus-visible:ring-2 focus-visible:outline-none"
						data-close-mobile-nav
						type="button"
					>
						<span aria-hidden="true">×</span>
					</button>
				</div>
				<nav
					className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4"
					aria-label="Mobile navigation"
				>
					<section className="pt-2">
						<p className="spec-tag px-3 pb-1.5">Main</p>
						<ul>
							{mobilePrimaryLinks.map((item) => (
								<li key={item.href}>
									<MobileNavLink compact {...item} />
								</li>
							))}
						</ul>
					</section>
					<hr className="border-border my-3" />
					<section className="pt-4">
						<p className="spec-tag px-3 pb-1.5">Popular services</p>
						<ul>
							{serviceMegaHighlights.map((item) => (
								<li key={item.href}>
									<MobileNavLink compact href={item.href} label={item.label} />
								</li>
							))}
							<li>
								<Link
									prefetch={false}
									className="text-primary hover:bg-muted focus-visible:ring-ring flex min-h-11 w-full items-center rounded-md px-3 py-2 text-left text-[0.9375rem] font-semibold outline-none focus-visible:ring-2"
									href={"/services" as Route}
								>
									Browse all services
								</Link>
							</li>
						</ul>
					</section>
					<section className="pt-4">
						<p className="spec-tag px-3 pb-1.5">Service categories</p>
						<ul className="grid grid-cols-2 gap-x-1">
							{serviceNavLinks
								.filter((item) => item.href !== "/services")
								.map((item) => (
									<li key={item.href}>
										<MobileNavLink
											compact
											href={item.href}
											label={item.label}
										/>
									</li>
								))}
						</ul>
					</section>
					<section className="pt-4">
						<p className="spec-tag px-3 pb-1.5">More</p>
						<ul className="grid grid-cols-2 gap-x-1">
							{mobileCompanyLinks.map((item) => (
								<li key={item.href}>
									<MobileNavLink compact href={item.href} label={item.label} />
								</li>
							))}
						</ul>
					</section>
				</nav>
				<div className="flex shrink-0 flex-col gap-2 p-4">
					<CallButton
						className="w-full gap-2"
						desktopLabel={`Call ${contactInfo.phoneDisplay}`}
						size="lg"
					/>
					<FreeQuoteButton className="w-full" size="lg" variant="outline" />
				</div>
			</div>
		</details>
	)
}
