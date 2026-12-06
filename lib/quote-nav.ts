import { freeQuoteHash, freeQuoteHref, freeQuotePath } from "@/lib/public-facts"

export function isModifiedClick(event: {
	altKey: boolean
	button: number
	ctrlKey: boolean
	metaKey: boolean
	shiftKey: boolean
}) {
	return (
		event.button !== 0 ||
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey
	)
}

/**
 * Same-page Get a Free Quote must land on #quote. Next client routing often
 * treats /contact#quote as the current page and does not scroll.
 */
export function scrollToQuoteForm(behavior: ScrollBehavior = "smooth") {
	if (typeof window === "undefined") return false
	if (window.location.pathname !== freeQuotePath) return false
	const target = document.getElementById(freeQuoteHash)
	if (!target) return false
	target.scrollIntoView({ behavior, block: "start" })
	if (window.location.hash !== `#${freeQuoteHash}`) {
		window.history.replaceState(null, "", freeQuoteHref)
	}
	const field = target.querySelector<HTMLElement>(
		'input:not([tabindex="-1"]):not([name="website"]), textarea, select',
	)
	const heading = document.getElementById("quote-heading")
	;(field ?? heading)?.focus({ preventScroll: true })
	return true
}

export function handleQuoteCtaClick(event: {
	altKey: boolean
	button: number
	ctrlKey: boolean
	metaKey: boolean
	preventDefault: () => void
	shiftKey: boolean
}) {
	if (isModifiedClick(event)) return
	if (scrollToQuoteForm()) event.preventDefault()
}
