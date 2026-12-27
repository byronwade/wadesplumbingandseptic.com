import { createServerFn } from "@tanstack/react-start"

import { quoteEmailConfigured } from "@/lib/quote-request"
import { tipsSignupStorageReady } from "@/lib/tips-signup"

export type SiteFlags = {
	quoteEmailReady: boolean
	tipsSignupReady: boolean
}

/** Server-only: Bindings live on the Worker. Never recompute these in the browser. */
export const loadSiteFlags = createServerFn({ method: "GET" }).handler(
	(): SiteFlags => ({
		quoteEmailReady: quoteEmailConfigured(),
		tipsSignupReady: tipsSignupStorageReady(),
	}),
)
