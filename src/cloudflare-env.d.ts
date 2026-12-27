declare module "cloudflare:workers" {
	import type { D1DatabaseLike } from "../lib/worker-env"

	export const env: {
		DB?: D1DatabaseLike
		RESEND_API_KEY?: string
		QUOTE_FROM_EMAIL?: string
		ENVIRONMENT?: string
		ASSETS?: { fetch: (request: Request) => Promise<Response> }
	}
}
