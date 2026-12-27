const WORKER_ENV_KEYS = [
	"BLOB_READ_WRITE_TOKEN",
	"RESEND_API_KEY",
	"QUOTE_FROM_EMAIL",
	"ENVIRONMENT",
] as const

/**
 * Copy Cloudflare Worker secrets and vars onto `process.env` so existing
 * Node-style readers (Blob, Resend, quote fail-closed) keep working.
 */
export function applyWorkerBindings(
	bindings: Record<string, unknown> | undefined,
) {
	if (!bindings) return
	for (const key of WORKER_ENV_KEYS) {
		const value = bindings[key]
		if (typeof value === "string" && value.length > 0) {
			process.env[key] ??= value
		}
	}
}
