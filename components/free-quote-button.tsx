import type { Route } from "next"
import Link from "next/link"

import { ArrowRight } from "@/components/icons"
import { buttonVariants } from "@/components/ui/button-variants"
import { freeQuoteCtaLabel, freeQuoteHref } from "@/lib/public-facts"
import { cn } from "@/lib/utils"

type QuoteButtonSize = "sm" | "lg" | "xl"
type QuoteButtonVariant = "default" | "outline" | "inverse"

/**
 * Visible Get a Free Quote control. Always deep-links to /contact#quote.
 * Production may show call-or-email there when quote email cannot send.
 * Same-page hash scrolling is handled on /contact by QuoteHashFocus.
 */
export function FreeQuoteButton({
	arrow = false,
	className,
	size = "lg",
	variant = "default",
	wrap = true,
}: {
	arrow?: boolean
	className?: string
	size?: QuoteButtonSize
	variant?: QuoteButtonVariant
	wrap?: boolean
}) {
	return (
		<Link
			prefetch={false}
			className={cn(buttonVariants({ variant, size, wrap }), className)}
			href={freeQuoteHref as Route}
		>
			{freeQuoteCtaLabel}
			{arrow ? <ArrowRight aria-hidden="true" /> : null}
		</Link>
	)
}
