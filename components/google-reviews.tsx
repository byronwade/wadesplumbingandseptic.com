import type { ReactNode } from "react"

import { buttonVariants } from "@/components/ui/button-variants"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

export const googleReviewCtaLabel = "Leave us a Google review"

/** Same-origin short path. Permanently redirects to `siteConfig.googleReviewUrl`. */
export const googleReviewPath = "/review"

export function GoogleReviewButton({
	onDark = false,
	children = googleReviewCtaLabel,
}: {
	onDark?: boolean
	children?: ReactNode
}) {
	return (
		<a
			className={cn(
				buttonVariants({ variant: "outline", wrap: true }),
				onDark
					? "focus-visible:ring-offset-ink text-on-dark border-white/30 bg-transparent hover:border-white/50 hover:bg-white/10 focus-visible:ring-white"
					: undefined,
			)}
			href={googleReviewPath}
		>
			{children}
		</a>
	)
}

export function GoogleReviewInvite({
	message = "Share your experience with Wade's Plumbing & Septic.",
	buttonLabel = googleReviewCtaLabel,
}: {
	message?: string
	buttonLabel?: string
}) {
	return (
		<section
			aria-label="Google reviews"
			className="container-shell section-y-tight"
		>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<p className="type-lead">{message}</p>
				<div className="flex flex-wrap items-center gap-x-6 gap-y-2">
					<GoogleReviewButton>{buttonLabel}</GoogleReviewButton>
					<a
						className="text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2"
						href={siteConfig.googleBusinessUrl}
					>
						Read reviews on Google
					</a>
				</div>
			</div>
		</section>
	)
}
