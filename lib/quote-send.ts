import {
	canAcceptWithoutMailer,
	formatQuoteEmail,
	quoteDefaultFrom,
	type QuoteRequest,
} from "@/lib/quote-request"
import { siteConfig } from "@/lib/site"
import { getWorkerDb } from "@/lib/worker-env"

export type QuoteDelivery =
	| { ok: true; channel: "email" | "dev" }
	| { ok: false; reason: "unavailable" | "upstream" }

function quoteFromAddress() {
	const override = process.env.QUOTE_FROM_EMAIL?.trim()
	return override || quoteDefaultFrom
}

export async function storeQuoteBackup(request: QuoteRequest) {
	const db = getWorkerDb()
	if (!db) return false

	const createdAt = new Date().toISOString()
	await db
		.prepare(
			"INSERT INTO quote_leads (id, created_at, payload) VALUES (?, ?, ?)",
		)
		.bind(
			crypto.randomUUID(),
			createdAt,
			JSON.stringify({
				receivedAt: createdAt,
				...request,
			}),
		)
		.run()
	return true
}

async function tryStoreQuoteBackup(request: QuoteRequest) {
	try {
		return await storeQuoteBackup(request)
	} catch (error) {
		console.error("quote: backup store failed", error)
		return false
	}
}

async function sendResend(apiKey: string, request: QuoteRequest) {
	const body: Record<string, unknown> = {
		from: quoteFromAddress(),
		to: [siteConfig.email],
		subject: `Free quote request from ${request.name}`,
		text: formatQuoteEmail(request),
	}
	if (request.email) body.reply_to = request.email

	const response = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify(body),
	})

	if (!response.ok) {
		console.error("quote: resend rejected", response.status)
	}

	return response.ok
}

export async function deliverQuoteRequest(
	request: QuoteRequest,
): Promise<QuoteDelivery> {
	const apiKey = process.env.RESEND_API_KEY
	if (apiKey) {
		try {
			const sent = await sendResend(apiKey, request)
			if (sent) {
				await tryStoreQuoteBackup(request)
				return { ok: true, channel: "email" }
			}
		} catch (error) {
			console.error("quote: email send failed", error)
		}
	}

	/*
	  Only Production must require a mailer. Local and preview keep a
	  working success path so the form can be tested.
	*/
	if (canAcceptWithoutMailer()) {
		console.info("[quote] accepted without email (not Production)")
		return { ok: true, channel: "dev" }
	}

	const reason = apiKey ? "upstream" : "unavailable"
	const backedUp = await tryStoreQuoteBackup(request)
	console.error("quote: delivery failed", {
		reason: apiKey ? "upstream" : "missing_resend_api_key",
		vercelEnv: process.env.VERCEL_ENV ?? "unset",
		backedUp,
	})
	return { ok: false, reason }
}
