import { CallButton } from "@/components/call-button"
import { FreeQuoteButton } from "@/components/free-quote-button"
import { contactInfo } from "@/lib/contact"

type ButtonSize = "lg" | "xl"
type CallVariant = "inverse" | "outline"

/**
 * Quote-first pair used on heroes, conversion bands, and the homepage.
 * Get a Free Quote always deep-links to /contact#quote. The contact page
 * shows the form when email can send, or call-or-email when it cannot.
 */
export function LeadActions({
	size = "xl",
	actionClassName = "w-full sm:w-auto",
	quoteArrow = false,
	callVariantWhenQuotePrimary = "inverse",
	includeCallWhenQuotePrimary = true,
}: {
	size?: ButtonSize
	actionClassName?: string
	quoteArrow?: boolean
	callVariantWhenQuotePrimary?: CallVariant
	includeCallWhenQuotePrimary?: boolean
	/** @deprecated Ignored. Quote CTAs stay visible even when the form is hidden. */
	quoteEmailReady?: boolean
	/** @deprecated Ignored. Helper text lived on the old call-first fallback. */
	fallbackTextClassName?: string
}) {
	return (
		<>
			<FreeQuoteButton
				arrow={quoteArrow}
				className={actionClassName}
				size={size}
			/>
			{includeCallWhenQuotePrimary ? (
				<CallButton
					className={actionClassName}
					desktopLabel={`Call ${contactInfo.phoneDisplay}`}
					prefer="dial"
					size={size}
					variant={callVariantWhenQuotePrimary}
				/>
			) : null}
		</>
	)
}
