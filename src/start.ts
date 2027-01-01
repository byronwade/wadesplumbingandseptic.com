import { env } from "cloudflare:workers"
import { createMiddleware, createStart } from "@tanstack/react-start"

import { handleSpecialRequest } from "@/lib/site-request"
import { applyWorkerBindings } from "@/lib/worker-env"

const siteRequestMiddleware = createMiddleware().server(
	async ({ next, request }) => {
		applyWorkerBindings(env as Record<string, unknown>)
		const special = await handleSpecialRequest(request)
		if (special) return special
		return next()
	},
)

export const startInstance = createStart(() => ({
	requestMiddleware: [siteRequestMiddleware],
}))
