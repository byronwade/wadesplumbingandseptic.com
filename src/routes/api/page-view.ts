import { createFileRoute } from "@tanstack/react-router"

import { pageViewCookieToken, pageViewKey } from "@/lib/page-views/keys"
import {
	appendSeenToken,
	hasSeenToken,
	seenCookieOptions,
} from "@/lib/page-views/seen-cookie"
import { incrementPageView } from "@/lib/page-views/store"
import type { PageViewKind } from "@/lib/page-views/types"

const SLUG_PATTERN = /^[a-z0-9]+(?:[a-z0-9/-]*[a-z0-9])?$/i

function parseBody(
	value: unknown,
): { kind: PageViewKind; slug: string } | null {
	if (!value || typeof value !== "object") return null
	const body = value as { kind?: unknown; slug?: unknown }
	if (body.kind !== "service" && body.kind !== "tip") return null
	if (typeof body.slug !== "string") return null
	const slug = body.slug.trim()
	if (!slug || slug.length > 180 || !SLUG_PATTERN.test(slug)) return null
	return { kind: body.kind, slug: slug.toLowerCase() }
}

function cookieValue(request: Request, name: string) {
	const header = request.headers.get("cookie") ?? ""
	for (const part of header.split(";")) {
		const [key, ...rest] = part.trim().split("=")
		if (key === name) return decodeURIComponent(rest.join("="))
	}
	return undefined
}

function setCookieHeader(
	name: string,
	value: string,
	options: ReturnType<typeof seenCookieOptions>,
) {
	const parts = [
		`${name}=${encodeURIComponent(value)}`,
		`Path=${options.path}`,
		`Max-Age=${options.maxAge}`,
		`SameSite=${options.sameSite}`,
		"HttpOnly",
	]
	if (options.secure) parts.push("Secure")
	return parts.join("; ")
}

async function POST({ request }: { request: Request }) {
	let json: unknown
	try {
		json = await request.json()
	} catch {
		return Response.json({ error: "Invalid JSON body" }, { status: 400 })
	}

	const parsed = parseBody(json)
	if (!parsed) {
		return Response.json(
			{ error: "Invalid page view payload" },
			{ status: 400 },
		)
	}

	const key = pageViewKey(parsed.kind, parsed.slug)
	const token = pageViewCookieToken(parsed.kind, parsed.slug)
	const cookieOptions = seenCookieOptions()
	const existing = cookieValue(request, cookieOptions.name)
	const isUnique = !hasSeenToken(existing, token)
	const record = await incrementPageView(key, { unique: isUnique })

	const headers = new Headers({ "Content-Type": "application/json" })
	if (isUnique) {
		headers.set(
			"Set-Cookie",
			setCookieHeader(
				cookieOptions.name,
				appendSeenToken(existing, token),
				cookieOptions,
			),
		)
	}

	return new Response(
		JSON.stringify({
			ok: true,
			unique: isUnique,
			stats: {
				unique: record.unique,
				views: record.views,
			},
		}),
		{ status: 200, headers },
	)
}

export const Route = createFileRoute("/api/page-view")({
	server: {
		handlers: {
			POST,
		},
	},
})
