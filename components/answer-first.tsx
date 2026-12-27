import type { Route } from "next"
import Link from "next/link"

import { type AnswerFirstInput } from "@/lib/answer-first"
import { contactInfo } from "@/lib/contact"
import { freeQuoteHref, weekdayHoursPhrase } from "@/lib/public-facts"
import { quoteEmailConfigured } from "@/lib/quote-request"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

/** Summary links stay in the line. 44px tap targets live on the chips above. */
const tapLinkClass =
	"text-foreground underline decoration-current/25 underline-offset-4 hover:decoration-current"

const chipClass = "quick-answer-chip min-h-11"

/**
 * First-body paragraph assistants can quote: what Wade's does, where, how to
 * get a free quote, and weekday hours. Phone stays a real link. The quote
 * form link is omitted when production cannot send email.
 *
 * Visible layout is a compact chip row plus a short summary so the full
 * sentence is still in the HTML for SEO tests, without a lone wrapped period.
 */
export function AnswerFirst({
	work,
	place,
	includeSepticNote = false,
	confirmAddress = false,
	quoteEmailReady = quoteEmailConfigured(),
	boxed = true,
	className,
}: AnswerFirstInput & {
	quoteEmailReady?: boolean
	className?: string
	/** Framed well for interior pages. Homepage uses an open editorial passage without the copper rail. The Quick answer label stays visible for crawlers. */
	boxed?: boolean
}) {
	const septic = includeSepticNote
		? " Septic work is system installation with engineers, not tank pumping."
		: ""
	const opening = confirmAddress
		? `${siteConfig.name} provides ${work} for selected addresses in ${place}, near the Santa Cruz County line, not full-town coverage. Call with the property address to confirm.`
		: `${siteConfig.name} provides ${work} in ${place}.`
	const lead = `${opening}${septic}`

	return (
		<section
			aria-label="Quick answer"
			className={cn("surface-paper border-border border-b", className)}
		>
			<div className="container-shell py-6 sm:py-8">
				<div
					className={
						boxed
							? "definition-callout speakable-summary"
							: "answer-passage speakable-summary"
					}
				>
					<p className="spec-label">Quick answer</p>
					{boxed ? (
						<ul className="mt-3 flex flex-wrap gap-[min(0.5rem,8px)]">
							<li>
								<span className={chipClass}>
									CSLB #{siteConfig.licenseNumber}
								</span>
							</li>
							<li>
								<span className={chipClass}>Quotes are free</span>
							</li>
							<li>
								<span className={chipClass}>{weekdayHoursPhrase()}</span>
							</li>
							<li>
								<a className={chipClass} href={siteConfig.phoneHref}>
									{siteConfig.phone}
								</a>
							</li>
							{quoteEmailReady ? null : (
								<li>
									<a className={chipClass} href={contactInfo.emailHref}>
										{siteConfig.email}
									</a>
								</li>
							)}
						</ul>
					) : null}
					<p className="type-body text-foreground mt-3 max-w-3xl text-pretty">
						{lead} Quotes are free. Licensed {siteConfig.licenses}. Call{" "}
						<a className={tapLinkClass} href={siteConfig.phoneHref}>
							{siteConfig.phone}
						</a>{" "}
						{weekdayHoursPhrase()} (closed Saturday and Sunday), or{" "}
						{quoteEmailReady ? (
							<span className="whitespace-nowrap">
								<Link
									className={tapLinkClass}
									href={freeQuoteHref as Route}
									prefetch={false}
								>
									request a free quote
								</Link>
								{"."}
							</span>
						) : (
							<>
								<Link
									className={tapLinkClass}
									href={freeQuoteHref as Route}
									prefetch={false}
								>
									request a free quote
								</Link>{" "}
								or email{" "}
								<span className="whitespace-nowrap">
									<a className={tapLinkClass} href={contactInfo.emailHref}>
										{siteConfig.email}
									</a>
									{"."}
								</span>
							</>
						)}
					</p>
				</div>
			</div>
		</section>
	)
}
