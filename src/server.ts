import { env } from "cloudflare:workers"
import handler, { createServerEntry } from "@tanstack/react-start/server-entry"

import { applyDefaultCacheControl, applySecurityHeaders } from "@/lib/http"
import { handleSpecialRequest } from "@/lib/site-request"
import { applyWorkerBindings } from "@/lib/worker-env"

applyWorkerBindings(env as Record<string, unknown>)

export default createServerEntry({
	async fetch(request, opts) {
		const url = new URL(request.url)
		const special = await handleSpecialRequest(request)
		if (special) return applySecurityHeaders(special)

		const response = await handler.fetch(request, opts)
		return applySecurityHeaders(
			applyDefaultCacheControl(response, url.pathname),
		)
	},
})
