import { siteConfig } from "@/lib/site"

export type GaLeadEvent =
	| { name: "phone_call_click"; params: undefined }
	| { name: "email_click"; params: undefined }
	| { name: "generate_lead"; params: { method: "review" | "form" } }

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
	return null
}

/** Classify a form submit. Only the quote form is tracked; no field values. */
export function leadEventFromFormAction(
	action: string | null | undefined,
	ariaLabel?: string | null,
): GaLeadEvent | null {
	if (ariaLabel?.trim() === "Free quote request") {
		return { name: "generate_lead", params: { method: "form" } }
	}
	if (!action) return null
	const pathname = sitePathname(action.trim())
	if (pathname === "/api/quote") {
		return { name: "generate_lead", params: { method: "form" } }
	}
	return null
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
			gtag("event", event.name)
			return
		case "generate_lead":
			gtag("event", event.name, event.params)
			return
		default: {
			const exhaustive: never = event
			void exhaustive
		}
	}
}

/**
 * One delegated listener for tel, mailto, /review, and quote form submits.
 * Returns a cleanup function.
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
		const lead = leadEventFromFormAction(
			target.getAttribute("action"),
			target.getAttribute("aria-label"),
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
