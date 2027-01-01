const STRING_BINDINGS = [
	"RESEND_API_KEY",
	"QUOTE_FROM_EMAIL",
	"ENVIRONMENT",
] as const

export type D1ResultLike<T = Record<string, unknown>> = {
	results: T[]
}

export type D1PreparedStatementLike = {
	bind(...values: unknown[]): D1PreparedStatementLike
	run(): Promise<unknown>
	first<T = Record<string, unknown>>(): Promise<T | null>
	all<T = Record<string, unknown>>(): Promise<D1ResultLike<T>>
}

export type D1DatabaseLike = {
	prepare(query: string): D1PreparedStatementLike
	batch<T = unknown>(
		statements: D1PreparedStatementLike[],
	): Promise<Array<D1ResultLike<T> | unknown>>
}

let workerDb: D1DatabaseLike | null = null

export function getWorkerDb() {
	return workerDb
}

export function setWorkerDb(db: D1DatabaseLike | null) {
	workerDb = db
}

function asWorkerDb(value: unknown): D1DatabaseLike | null {
	if (!value || typeof value !== "object") return null
	const candidate = value as Partial<D1DatabaseLike>
	if (typeof candidate.prepare !== "function") return null
	if (typeof candidate.batch !== "function") return null
	return candidate as D1DatabaseLike
}

/**
 * Copy Cloudflare Worker secrets and vars onto `process.env` per request.
 * Worker env is injected at request time, so module-scope reads stay empty.
 * `DB` is stored on this module so storage code never imports `cloudflare:workers`.
 */
export function applyWorkerBindings(
	bindings: Record<string, unknown> | undefined,
) {
	if (!bindings) return
	for (const key of STRING_BINDINGS) {
		const value = bindings[key]
		if (typeof value === "string" && value.length > 0) {
			process.env[key] = value
		}
	}
	if ("DB" in bindings) {
		setWorkerDb(asWorkerDb(bindings.DB))
	}
}
