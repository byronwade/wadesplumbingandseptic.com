import { createFileRoute } from "@tanstack/react-router"

import { isTrustedQuoteRequest, quoteClientIp } from "@/lib/quote-guard"
import { storeTipsSignup } from "@/lib/tips-signup-store"
import {
	parseTipsSignup,
	tipsSignupReturnHref,
	tipsSignupReturnPath,
	tipsSignupStorageReady,
	tipsSignupUnavailableCopy,
	tipsSignupWaitCopy,
	type TipsSignupQueryResult,
} from "@/lib/tips-signup"

const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 5

const recent = new Map<string, number[]>()

function rateLimited(ip: string) {
	const now = Date.now()
	const stamps = (recent.get(ip) ?? []).filter(
		(stamp) => now - stamp < RATE_WINDOW_MS,
	)
	if (stamps.length >= RATE_MAX) {
		recent.set(ip, stamps)
		return true
	}
	stamps.push(now)
	recent.set(ip, stamps)
	return false
}

function wantsJson(request: Request, contentType: string) {
	if (contentType.includes("application/json")) return true
	const accept = request.headers.get("accept") ?? ""
	return accept.includes("application/json")
}

async function readPayload(request: Request, contentType: string) {
	if (contentType.includes("application/json")) {
		return request.json() as Promise<unknown>
	}
	const form = await request.formData()
	const payload: Record<string, string> = {}
	for (const [key, value] of form.entries()) {
		if (typeof value === "string") payload[key] = value
	}
	return payload
}

function returnPathFromPayload(payload: unknown) {
	if (!payload || typeof payload !== "object") {
		return tipsSignupReturnPath(undefined)
	}
	return tipsSignupReturnPath((payload as Record<string, unknown>).next)
}

function redirectTo(
	request: Request,
	pathname: string,
	result: TipsSignupQueryResult,
) {
	return Response.redirect(
		new URL(tipsSignupReturnHref(pathname, result), request.url),
		303,
	)
}

async function POST({ request }: { request: Request }) {
	if (!isTrustedQuoteRequest(request.headers)) {
		return Response.json({ error: "Invalid origin" }, { status: 403 })
	}

	const contentType = request.headers.get("content-type") ?? ""
	const json = wantsJson(request, contentType)

	let payload: unknown
	try {
		payload = await readPayload(request, contentType)
	} catch {
		if (json) {
			return Response.json({ error: "Invalid request body" }, { status: 400 })
		}
		return redirectTo(request, tipsSignupReturnPath(undefined), "error")
	}

	const nextPath = returnPathFromPayload(payload)

	if (!tipsSignupStorageReady()) {
		if (json) {
			return Response.json(
				{ ok: false, error: tipsSignupUnavailableCopy },
				{ status: 503 },
			)
		}
		return redirectTo(request, nextPath, "error")
	}

	const ip = quoteClientIp(request.headers)
	if (rateLimited(ip)) {
		if (json) {
			return Response.json(
				{ ok: false, error: tipsSignupWaitCopy },
				{ status: 429 },
			)
		}
		return redirectTo(request, nextPath, "wait")
	}

	const parsed = parseTipsSignup(payload)
	if (!parsed.ok) {
		if (json) {
			return Response.json({ ok: false, error: parsed.error }, { status: 400 })
		}
		return redirectTo(request, nextPath, "invalid")
	}

	if (parsed.spam) {
		if (json) return Response.json({ ok: true })
		return redirectTo(request, nextPath, "saved")
	}

	const stored = await storeTipsSignup(parsed.value)
	if (!stored.ok) {
		if (json) {
			return Response.json(
				{ ok: false, error: tipsSignupUnavailableCopy },
				{ status: 503 },
			)
		}
		return redirectTo(request, nextPath, "error")
	}

	if (json) return Response.json({ ok: true })
	return redirectTo(request, nextPath, "saved")
}

export const Route = createFileRoute("/api/tips-signup")({
	server: {
		handlers: {
			POST,
		},
	},
})
