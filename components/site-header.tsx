import Link from "@/components/app-link"

import { BrandLockup } from "@/components/brand-mark"
import { DeferredHeaderNav } from "@/components/deferred-header-nav"
import { HeaderToolbar } from "@/components/header-toolbar"
import { OfficeHoursStatus } from "@/components/office-status"
import { siteConfig } from "@/lib/site"

export function SiteHeader() {
	return (
		<header className="bg-ink text-on-dark sticky top-0 z-50 shadow-[var(--hairline-top),var(--chrome-rim)]">
			<div className="bg-dark-0 hidden sm:block">
				<div className="container-shell text-on-dark-muted flex items-center justify-between gap-4 py-1.5 text-xs font-medium">
					<OfficeHoursStatus />
					<p className="spec-nums hidden tracking-[0.04em] md:block">
						CSLB #{siteConfig.licenseNumber}
					</p>
					<Link
						prefetch={false}
						className="hover:text-on-dark hidden max-w-md truncate transition-colors lg:inline"
						href="/service-areas"
					>
						Ben Lomond · Santa Cruz County
					</Link>
				</div>
			</div>

			{/* Rem-based container queries let navigation reflow with enlarged text.
			    The relative shell keeps mega-menu viewports at full header width. */}
			<div className="@container/header relative">
				<div className="container-shell flex h-16 min-w-0 items-center justify-between gap-3 sm:h-18">
					{/*
					  The brand gets whatever the controls leave. The query is in rem, so
					  with enlarged text the wordmark steps aside before it can run under
					  the search and call buttons; the mark and the link name stay.
					*/}
					<div className="@container min-w-0 flex-1 @min-[64rem]/header:@container-normal @min-[64rem]/header:flex-initial">
						<Link
							prefetch={false}
							className="flex min-h-11 max-w-full items-center"
							href="/"
							aria-label="Wade's Plumbing & Septic home"
						>
							<BrandLockup
								fetchPriority="low"
								loading="eager"
								size={44}
								wordmarkClassName="@max-[7.5rem]:hidden @min-[64rem]/header:[&_span:first-child]:whitespace-nowrap"
							/>
						</Link>
					</div>

					<DeferredHeaderNav />
					<HeaderToolbar />
				</div>
			</div>
		</header>
	)
}
