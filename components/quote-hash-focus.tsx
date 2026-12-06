"use client"

import { useEffect } from "react"

import { freeQuoteHash, freeQuoteHref } from "@/lib/public-facts"
import { isModifiedClick, scrollToQuoteForm } from "@/lib/quote-nav"

/**
 * After a client navigation to /contact#quote, Next may paint the page
 * without scrolling. Clicks on Get a Free Quote while already on /contact
 * have the same gap. Handle both here so the sticky bar and in-page CTAs
 * stay server HTML.
 */
export function QuoteHashFocus() {
	useEffect(() => {
		function scrollIfQuoted() {
			if (window.location.hash === `#${freeQuoteHash}`) {
				scrollToQuoteForm("auto")
			}
		}

		scrollIfQuoted()

		function onClick(event: MouseEvent) {
			if (isModifiedClick(event)) return
			const link = event
				.composedPath()
				.find(
					(node): node is HTMLAnchorElement =>
						node instanceof HTMLAnchorElement &&
						node.getAttribute("href") === freeQuoteHref,
				)
			if (!link) return
			if (!scrollToQuoteForm()) return
			event.preventDefault()
		}

		window.addEventListener("hashchange", scrollIfQuoted)
		document.addEventListener("click", onClick, true)
		return () => {
			window.removeEventListener("hashchange", scrollIfQuoted)
			document.removeEventListener("click", onClick, true)
		}
	}, [])

	return null
}
