import { NextResponse } from "next/server"

import { isTrustedQuoteRequest, quoteClientIp } from "@/lib/quote-guard"
import { storeTipsSignup } from "@/lib/tips-signup-store"
import {
	parseTipsSignup,
	tipsSignupStorageReady,
	tipsSignupUnavailableCopy,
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

async function readPayload(request: Request) {
	const contentType = request.headers.get("content-type") ?? ""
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

export async function POST(request: Request) {
	if (!isTrustedQuoteRequest(request.headers)) {
		return NextResponse.json({ error: "Invalid origin" }, { status: 403 })
	}

	if (!tipsSignupStorageReady()) {
		return NextResponse.json(
			{ ok: false, error: tipsSignupUnavailableCopy },
			{ status: 503 },
		)
	}

	const ip = quoteClientIp(request.headers)
	if (rateLimited(ip)) {
		return NextResponse.json(
			{
				ok: false,
				error: "Please wait a few minutes before sending another signup.",
			},
			{ status: 429 },
		)
	}

	let payload: unknown
	try {
		payload = await readPayload(request)
	} catch {
		return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
	}

	const parsed = parseTipsSignup(payload)
	if (!parsed.ok) {
		return NextResponse.json(
			{ ok: false, error: parsed.error },
			{ status: 400 },
		)
	}

	if (parsed.spam) return NextResponse.json({ ok: true })

	const stored = await storeTipsSignup(parsed.value)
	if (!stored.ok) {
		return NextResponse.json(
			{ ok: false, error: tipsSignupUnavailableCopy },
			{ status: 503 },
		)
	}

	return NextResponse.json({ ok: true })
}
