import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicEpisodes,
} from "@/lib/leaks-and-logic"
import { getWorkerDb } from "@/lib/worker-env"

export const TIPS_SIGNUP_EMAIL_MAX = 120
export const TIPS_SIGNUP_PATH = "/api/tips-signup"
export const TIPS_SIGNUP_HASH = "tips-signup"

const TIPS_SIGNUP_ARCHIVE_PATHS = [
	"/expert-tips",
	"/expert-tips/popular",
	"/expert-tips/trending",
] as const

const TIPS_SIGNUP_TAXONOMY_PATH = /^\/(category|tag)\/[a-z0-9]+(?:-[a-z0-9]+)*$/

export const tipsSignupAllowedReturnPaths = [
	LEAKS_AND_LOGIC_PATH,
	...leaksAndLogicEpisodes.map((episode) => `/${episode.slug}`),
	...TIPS_SIGNUP_ARCHIVE_PATHS,
] as const

export type TipsSignupQueryResult = "saved" | "error" | "invalid" | "wait"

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

/** True when Cloudflare D1 is bound so signups can be stored. */
export function tipsSignupStorageReady() {
	return Boolean(getWorkerDb())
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

export const tipsSignupSuccessCopy =
	"Saved. We will not send mail until the weekly tip starts."

export const tipsSignupWaitCopy =
	"Please wait a few minutes before sending another signup."

export const tipsSignupInvalidCopy = "Enter an email address we can use."

/** Hub, episodes, Expert Tips archives, and taxonomy archives may receive a no-JS 303. */
export function tipsSignupReturnPath(value: unknown) {
	const raw = typeof value === "string" ? value.trim() : ""
	const path = raw.replace(/\/+$/, "") || "/"
	if ((tipsSignupAllowedReturnPaths as readonly string[]).includes(path)) {
		return path
	}
	if (TIPS_SIGNUP_TAXONOMY_PATH.test(path)) return path
	return LEAKS_AND_LOGIC_PATH
}

export function tipsSignupReturnHref(
	pathname: string,
	result: TipsSignupQueryResult,
) {
	return `${tipsSignupReturnPath(pathname)}?tips=${result}#${TIPS_SIGNUP_HASH}`
}

export function tipsSignupResultFromQuery(
	tips: string | string[] | undefined,
): TipsSignupQueryResult | null {
	const flag = Array.isArray(tips) ? tips[0] : tips
	if (
		flag === "saved" ||
		flag === "error" ||
		flag === "invalid" ||
		flag === "wait"
	) {
		return flag
	}
	return null
}

export function tipsSignupMessage(result: TipsSignupQueryResult | null) {
	if (result === "saved") return tipsSignupSuccessCopy
	if (result === "error") return tipsSignupUnavailableCopy
	if (result === "invalid") return tipsSignupInvalidCopy
	if (result === "wait") return tipsSignupWaitCopy
	return null
}
