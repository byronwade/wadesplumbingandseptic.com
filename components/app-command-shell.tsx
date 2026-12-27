"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { useAppPathname } from "@/lib/app-router"
import { lazyOnClient } from "@/lib/client-only"

import { freeQuoteHash, freeQuoteHref } from "@/lib/public-facts"
import { isModifiedClick, scrollToQuoteForm } from "@/lib/quote-nav"
import { loadSearchIndex, prefetchSearchIndex } from "@/lib/search-client"
import { OPEN_GLOBAL_SEARCH_EVENT } from "@/lib/search-events"

/*
  The dialog (cmdk, Radix Dialog and the search UI) is only fetched the first
  time someone opens search. Shipping it statically cost every page about
  80 KB of JavaScript (25 KB compressed) that most visitors never use.
*/
const CommandMenuDialog = lazyOnClient(
	() =>
		import("@/components/command-menu").then((mod) => mod.CommandMenuDialog),
	null,
)

/**
 * Root-level search shell. The Cmd/Ctrl+K shortcut and the header search
 * buttons (via OPEN_GLOBAL_SEARCH_EVENT) are always wired from first
 * hydration; the dialog itself loads on demand.
 */
export function AppCommandShell() {
	const [open, setOpen] = useState(false)
	const [requested, setRequested] = useState(false)
	const pathname = useAppPathname()
	// Whatever had focus when search opened (usually a header search button).
	const returnFocusRef = useRef<HTMLElement | null>(null)

	useEffect(() => {
		if (pathname !== "/contact") return
		let frame = 0
		let tries = 0
		function attempt() {
			if (window.location.hash !== `#${freeQuoteHash}`) return
			if (scrollToQuoteForm("auto")) return
			if (tries++ < 90) frame = window.requestAnimationFrame(attempt)
		}
		attempt()
		window.addEventListener("hashchange", attempt)
		return () => {
			window.cancelAnimationFrame(frame)
			window.removeEventListener("hashchange", attempt)
		}
	}, [pathname])

	useEffect(() => {
		const rememberFocus = () => {
			const active = document.activeElement
			if (active instanceof HTMLElement && !active.closest("[role=dialog]")) {
				returnFocusRef.current = active
			}
		}

		const openSearch = () => {
			rememberFocus()
			setRequested(true)
			void loadSearchIndex()
			setOpen(true)
		}

		const onKeyDown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault()
				rememberFocus()
				setRequested(true)
				void loadSearchIndex()
				setOpen((current) => !current)
			}
		}

		const onSearchClick = (event: Event) => {
			const target = event.target
			if (!(target instanceof Element)) return
			if (!target.closest("[data-open-search]")) return
			event.preventDefault()
			openSearch()
		}

		const onSearchHover = (event: Event) => {
			const target = event.target
			if (!(target instanceof Element)) return
			if (!target.closest("[data-open-search]")) return
			void prefetchSearchIndex()
		}

		const onQuoteClick = (event: Event) => {
			if (!(event instanceof MouseEvent) || isModifiedClick(event)) return
			const target = event.target
			if (!(target instanceof Element)) return
			const link = target.closest("a")
			if (!link || link.getAttribute("href") !== freeQuoteHref) return
			if (!scrollToQuoteForm()) return
			event.preventDefault()
		}

		window.addEventListener("keydown", onKeyDown)
		window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, openSearch)
		document.addEventListener("click", onSearchClick)
		document.addEventListener("click", onQuoteClick, true)
		document.addEventListener("pointerenter", onSearchHover, true)
		return () => {
			window.removeEventListener("keydown", onKeyDown)
			window.removeEventListener(OPEN_GLOBAL_SEARCH_EVENT, openSearch)
			document.removeEventListener("click", onSearchClick)
			document.removeEventListener("click", onQuoteClick, true)
			document.removeEventListener("pointerenter", onSearchHover, true)
		}
	}, [])

	// The dialog has no Radix Trigger, so return focus to the opener ourselves.
	const restoreFocus = useCallback((event: Event) => {
		const target = returnFocusRef.current
		returnFocusRef.current = null
		if (target?.isConnected) {
			event.preventDefault()
			target.focus()
		}
	}, [])

	if (!requested) return null

	return (
		<CommandMenuDialog
			open={open}
			onOpenChange={setOpen}
			onCloseAutoFocus={restoreFocus}
		/>
	)
}
