import { Suspense } from "react"

import { ProtectedContactLink } from "@/components/protected-contact"
import { QuoteCallEmail } from "@/components/quote-call-email"
import { QuoteFormEnhance } from "@/components/quote-form-enhance"
import { QuoteFormMarkup } from "@/components/quote-form-markup"
import { VirtualBusinessCard } from "@/components/virtual-business-card"
import { contactInfo } from "@/lib/contact"
import { callForFreeQuoteLabel, freeQuoteHash } from "@/lib/public-facts"
import {
	quoteEmailConfigured,
	quoteFormErrorFromQuery,
	type QuoteTownOption,
} from "@/lib/quote-request"
import { serviceAreaLocations } from "@/lib/service-areas"

const towns: QuoteTownOption[] = serviceAreaLocations.map((location) => ({
	name: location.name,
	slug: location.slug,
}))

export function ContactLead({
	initialError = null,
	quoteEmailReady = quoteEmailConfigured(),
}: {
	initialError?: string | null
	quoteEmailReady?: boolean
}) {
	return (
		<section
			aria-labelledby="quote-heading"
			className="container-shell pt-6 pb-[calc(var(--space-section-y-tight)+var(--call-bar-h))] sm:pt-8 lg:pt-[var(--space-section-y-tight)]"
			id={freeQuoteHash}
		>
			<div className="section-head mb-6 max-w-2xl">
				<p className="spec-label">Free quote</p>
				{quoteEmailReady ? (
					<>
						<h2 className="type-title" id="quote-heading" tabIndex={-1}>
							Tell us what you need
						</h2>
						<p className="type-lead">
							Name, phone, and a short note. We follow up during office hours.
							Call{" "}
							<ProtectedContactLink
								className="text-foreground inline-flex min-h-11 items-center font-semibold whitespace-nowrap underline underline-offset-4"
								kind="phone"
							>
								{contactInfo.phoneDisplay}
							</ProtectedContactLink>{" "}
							if you can talk now.
						</p>
					</>
				) : (
					<>
						<h2 className="type-title" id="quote-heading" tabIndex={-1}>
							{callForFreeQuoteLabel}
						</h2>
						<p className="type-lead">
							Call{" "}
							<ProtectedContactLink
								className="text-foreground inline-flex min-h-11 items-center font-semibold whitespace-nowrap underline underline-offset-4"
								kind="phone"
							>
								{contactInfo.phoneDisplay}
							</ProtectedContactLink>{" "}
							or email the office during weekday hours. Quotes are free.
						</p>
					</>
				)}
			</div>
			<div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
				{quoteEmailReady ? (
					<QuoteFormEnhance initialError={initialError} towns={towns}>
						<QuoteFormMarkup initialError={initialError} towns={towns} />
					</QuoteFormEnhance>
				) : (
					<div>
						{initialError ? (
							<div
								className="border-destructive/40 bg-destructive/10 text-destructive mb-5 rounded-md border px-3 py-3 text-sm"
								role="alert"
								tabIndex={-1}
							>
								{initialError}
							</div>
						) : null}
						<QuoteCallEmail />
					</div>
				)}
				<VirtualBusinessCard id="contact-business-card" />
			</div>
		</section>
	)
}

async function ContactLeadFromSearch({
	searchParams,
}: {
	searchParams: Promise<{ quote?: string | string[] | undefined }>
}) {
	const params = await searchParams
	return <ContactLead initialError={quoteFormErrorFromQuery(params.quote)} />
}

/** Reads `?quote=` outside the static shell so /contact still prerenders. */
export function ContactLeadSlot({
	searchParams,
}: {
	searchParams: Promise<{ quote?: string | string[] | undefined }>
}) {
	return (
		<Suspense fallback={<ContactLead />}>
			<ContactLeadFromSearch searchParams={searchParams} />
		</Suspense>
	)
}
