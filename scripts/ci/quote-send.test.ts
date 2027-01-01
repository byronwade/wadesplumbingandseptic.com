import assert from "node:assert/strict"
import test from "node:test"

import { deliverQuoteRequest, storeQuoteBackup } from "../../lib/quote-send"
import { setWorkerDb } from "../../lib/worker-env"
import { MemoryD1Database } from "./mock-d1"

const request = {
	name: "Alex Rivera",
	phone: "8312250000",
	email: "alex@example.com",
	address: "123 Pine Street",
	town: "Felton",
	message: "Slow kitchen drain and a septic alarm light.",
}

test("quote backup inserts JSON into D1 when the binding is present", async () => {
	const db = new MemoryD1Database()
	setWorkerDb(db)
	try {
		assert.equal(await storeQuoteBackup(request), true)
		assert.equal(db.quotes.length, 1)
		const payload = JSON.parse(db.quotes[0]?.payload ?? "{}") as Record<
			string,
			unknown
		>
		assert.equal(payload.name, request.name)
		assert.equal(payload.email, request.email)
		assert.equal(payload.message, request.message)
		assert.equal(typeof payload.receivedAt, "string")
		assert.equal(typeof db.quotes[0]?.id, "string")
		assert.equal(typeof db.quotes[0]?.created_at, "string")
	} finally {
		setWorkerDb(null)
	}
})

test("quote backup is skipped without D1 and does not mark a failed send as success", async () => {
	setWorkerDb(null)
	assert.equal(await storeQuoteBackup(request), false)

	const previousEnv = process.env.ENVIRONMENT
	const previousKey = process.env.RESEND_API_KEY
	process.env.ENVIRONMENT = "production"
	delete process.env.RESEND_API_KEY
	try {
		const delivery = await deliverQuoteRequest(request)
		assert.deepEqual(delivery, { ok: false, reason: "unavailable" })
	} finally {
		if (previousEnv === undefined) delete process.env.ENVIRONMENT
		else process.env.ENVIRONMENT = previousEnv
		if (previousKey === undefined) delete process.env.RESEND_API_KEY
		else process.env.RESEND_API_KEY = previousKey
	}
})
