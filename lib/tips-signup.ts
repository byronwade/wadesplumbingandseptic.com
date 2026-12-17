export const TIPS_SIGNUP_EMAIL_MAX = 120
export const TIPS_SIGNUP_PATH = "/api/tips-signup"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type TipsSignupRequest = {
	email: string
}

export type TipsSignupValidation =
	| { ok: true; value: TipsSignupRequest; spam: boolean }
	| { ok: false; error: string }

function asString(value: unknown): string {
	return typeof value === "string" ? value : ""
}

function collapseSpace(value: string) {
	return value.replace(/\s+/g, " ").trim()
}

/** True when Vercel Blob is configured so signups can be stored. */
export function tipsSignupStorageReady() {
	return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim())
}

/**
 * Validate an email-only signup. A filled honeypot is accepted as spam and
 * must not be stored.
 */
export function parseTipsSignup(input: unknown): TipsSignupValidation {
	if (!input || typeof input !== "object") {
		return { ok: false, error: "Enter an email address." }
	}

	const body = input as Record<string, unknown>
	const honeypot = collapseSpace(asString(body.website ?? body.company))
	const email = collapseSpace(asString(body.email))
		.slice(0, TIPS_SIGNUP_EMAIL_MAX)
		.toLowerCase()

	if (!email) return { ok: false, error: "Enter an email address." }
	if (!EMAIL_PATTERN.test(email)) {
		return { ok: false, error: "Enter an email address we can use." }
	}

	return { ok: true, spam: honeypot.length > 0, value: { email } }
}

export const tipsSignupPrivacyNote =
	"Email only. We store the address and do not send mail yet. See our privacy policy."

export const tipsSignupUnavailableCopy =
	"Email signup is not available right now. Call 831.225.4344 or email support@wadesinc.io."
