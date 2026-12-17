import "server-only"

import { put } from "@vercel/blob"

import type { TipsSignupRequest } from "@/lib/tips-signup"

export type TipsSignupStoreResult =
	{ ok: true } | { ok: false; reason: "unavailable" | "upstream" }

export async function storeTipsSignup(
	signup: TipsSignupRequest,
): Promise<TipsSignupStoreResult> {
	if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
		return { ok: false, reason: "unavailable" }
	}

	const stamp = new Date().toISOString().replaceAll(":", "-")
	try {
		await put(
			`tips-signups/${stamp}.json`,
			JSON.stringify({
				receivedAt: new Date().toISOString(),
				email: signup.email,
			}),
			{
				access: "private",
				addRandomSuffix: true,
				contentType: "application/json",
			},
		)
		return { ok: true }
	} catch (error) {
		console.error("tips-signup: store failed", error)
		return { ok: false, reason: "upstream" }
	}
}
