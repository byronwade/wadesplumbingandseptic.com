import { env } from "cloudflare:workers"
import {
	createServerEntry,
	createStartHandler,
	defaultStreamHandler,
} from "@tanstack/react-start/server"

import { applyDefaultCacheControl, applySecurityHeaders } from "@/lib/http"
import { applyWorkerBindings } from "@/lib/worker-env"

const startFetch = createStartHandler(defaultStreamHandler)

function withSiteHeaders(response: Response, pathname: string) {
	return applySecurityHeaders(applyDefaultCacheControl(response, pathname))
}

function isHtmlResponse(response: Response) {
	const type = response.headers.get("content-type") ?? ""
	return type.includes("text/html")
}

export default createServerEntry({
	async fetch(request, opts) {
		applyWorkerBindings(env as Record<string, unknown>)

		const url = new URL(request.url)
		const response = await startFetch(request, opts)
		if (response.status === 404 && env.ASSETS) {
			const asset = await env.ASSETS.fetch(request)
			if (asset.ok && !isHtmlResponse(asset)) {
				return withSiteHeaders(asset, url.pathname)
			}
		}

		return withSiteHeaders(response, url.pathname)
	},
})
