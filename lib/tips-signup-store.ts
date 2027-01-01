import type { TipsSignupRequest } from "@/lib/tips-signup"
import { getWorkerDb } from "@/lib/worker-env"

export type TipsSignupStoreResult =
	{ ok: true } | { ok: false; reason: "unavailable" | "upstream" }

export async function storeTipsSignup(
	signup: TipsSignupRequest,
): Promise<TipsSignupStoreResult> {
	const db = getWorkerDb()
	if (!db) {
		return { ok: false, reason: "unavailable" }
	}

	const createdAt = new Date().toISOString()
	try {
		await db
			.prepare(
				`INSERT OR IGNORE INTO tips_signups (id, email, source, path, created_at, payload)
VALUES (?, ?, ?, ?, ?, ?)`,
			)
			.bind(
				crypto.randomUUID(),
				signup.email,
				null,
				null,
				createdAt,
				JSON.stringify({
					receivedAt: createdAt,
					email: signup.email,
				}),
			)
			.run()
		return { ok: true }
	} catch (error) {
		console.error("tips-signup: store failed", error)
		return { ok: false, reason: "upstream" }
	}
}
