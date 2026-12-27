declare module "cloudflare:workers" {
	export const env: {
		BLOB_READ_WRITE_TOKEN?: string
		RESEND_API_KEY?: string
		QUOTE_FROM_EMAIL?: string
		ENVIRONMENT?: string
		ASSETS?: { fetch: (request: Request) => Promise<Response> }
	}
}
