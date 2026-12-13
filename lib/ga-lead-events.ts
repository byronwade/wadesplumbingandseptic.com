import { freeQuoteHash, freeQuotePath } from "@/lib/public-facts"
import { siteConfig } from "@/lib/site"

export type GaLeadEvent =
	| { name: "phone_call_click"; params: undefined }
	| { name: "email_click"; params: undefined }
	| {
			name: "generate_lead"
			params: { method: "review" | "form" | "quote" }
	  }

const BEACON = { transport_type: "beacon" } as const

type GtagFn = (...args: unknown[]) => void

function sitePathname(href: string) {
	try {
		const url = new URL(href, siteConfig.url)
		const host = url.hostname.toLowerCase()
		if (
			host !== "www.wadesplumbingandseptic.com" &&
			host !== "wadesplumbingandseptic.com"
		) {
			return null
		}
		const pathname = url.pathname.replace(/\/+$/, "") || "/"
		return pathname
	} catch {
		return null
	}
}

/** Classify a clicked href. Params never include phone, email, or other PII. */
export function leadEventFromAnchorHref(
	href: string | null | undefined,
): GaLeadEvent | null {
	if (!href) return null
	const trimmed = href.trim()
	if (!trimmed) return null

	const colon = trimmed.indexOf(":")
	const protocol = colon === -1 ? "" : trimmed.slice(0, colon).toLowerCase()
	if (protocol === "tel") return { name: "phone_call_click", params: undefined }
	if (protocol === "mailto") return { name: "email_click", params: undefined }

	const pathname = sitePathname(trimmed)
	if (pathname === "/review") {
		return { name: "generate_lead", params: { method: "review" } }
	}
	try {
		const url = new URL(trimmed, siteConfig.url)
		const path = url.pathname.replace(/\/+$/, "") || "/"
		const hash = url.hash.replace(/^#/, "")
		if (path === freeQuotePath && hash === freeQuoteHash) {
			return { name: "generate_lead", params: { method: "quote" } }
		}
	} catch {
		/* Invalid URLs are not lead events. */
	}
	return null
}

export const QUOTE_FORM_LEAD_EVENT: GaLeadEvent = {
	name: "generate_lead",
	params: { method: "form" },
}

/** Classify a form submit. Only the quote form is tracked; no field values. */
export function leadEventFromFormAction(
	action: string | null | undefined,
	ariaLabel?: string | null,
): GaLeadEvent | null {
	if (ariaLabel?.trim() === "Free quote request") return QUOTE_FORM_LEAD_EVENT
	if (!action) return null
	const pathname = sitePathname(action.trim())
	if (pathname === "/api/quote") return QUOTE_FORM_LEAD_EVENT
	return null
}

/**
 * Native (no-JS) quote POSTs still bubble here. React's handler calls
 * preventDefault first, so invalid and in-flight JS submits are skipped;
 * successful JS submits fire from QuoteForm after `/api/quote` returns OK.
 */
export function leadEventFromFormSubmit(
	action: string | null | undefined,
	ariaLabel: string | null | undefined,
	defaultPrevented: boolean,
): GaLeadEvent | null {
	if (defaultPrevented) return null
	return leadEventFromFormAction(action, ariaLabel)
}

export function sendGaLeadEvent(event: GaLeadEvent) {
	const runtime = globalThis as typeof globalThis & {
		window?: Window & { gtag?: GtagFn }
	}
	const gtag = runtime.window?.gtag
	if (typeof gtag !== "function") return
	switch (event.name) {
		case "phone_call_click":
		case "email_click":
			gtag("event", event.name, BEACON)
			return
		case "generate_lead":
			gtag("event", event.name, { ...event.params, ...BEACON })
			return
		default: {
			const exhaustive: never = event
			void exhaustive
		}
	}
}

/** Search, command menu, and other non-anchor navigations. */
export function trackLeadHref(href: string) {
	const lead = leadEventFromAnchorHref(href)
	if (lead) sendGaLeadEvent(lead)
}

/**
 * One delegated listener for tel, mailto, /review, quote CTAs, and quote
 * form submits. Search quote actions also call trackLeadHref. Returns a
 * cleanup function.
 */
export function bindGaLeadEvents(root: ParentNode = document) {
	function onClick(event: Event) {
		const target = event.target
		if (!(target instanceof Element)) return
		const anchor = target.closest("a")
		if (!anchor) return
		const lead = leadEventFromAnchorHref(anchor.getAttribute("href"))
		if (lead) sendGaLeadEvent(lead)
	}

	function onSubmit(event: Event) {
		const target = event.target
		if (!(target instanceof HTMLFormElement)) return
		const lead = leadEventFromFormSubmit(
			target.getAttribute("action"),
			target.getAttribute("aria-label"),
			event.defaultPrevented,
		)
		if (lead) sendGaLeadEvent(lead)
	}

	root.addEventListener("click", onClick)
	root.addEventListener("submit", onSubmit)
	return () => {
		root.removeEventListener("click", onClick)
		root.removeEventListener("submit", onSubmit)
	}
}
