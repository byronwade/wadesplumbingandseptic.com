import { createMiddleware, createStart } from "@tanstack/react-start"

import { handleSpecialRequest } from "@/lib/site-request"

const siteRequestMiddleware = createMiddleware().server(
	async ({ next, request }) => {
		const special = await handleSpecialRequest(request)
		if (special) return special
		return next()
	},
)

export const startInstance = createStart(() => ({
	requestMiddleware: [siteRequestMiddleware],
}))
