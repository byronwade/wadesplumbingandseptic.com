import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TipsSignupForm } from "../../components/tips-signup"
import { LEAKS_AND_LOGIC_PATH } from "../../lib/leaks-and-logic"
import { storeTipsSignup } from "../../lib/tips-signup-store"
import {
	parseTipsSignup,
	tipsSignupResultFromQuery,
	tipsSignupReturnHref,
	tipsSignupReturnPath,
	tipsSignupStorageReady,
	tipsSignupSuccessCopy,
	tipsSignupUnavailableCopy,
} from "../../lib/tips-signup"
import { applyWorkerBindings, setWorkerDb } from "../../lib/worker-env"
import { MemoryD1Database } from "./mock-d1"

test("email-only signup accepts a valid address", () => {
	const parsed = parseTipsSignup({ email: "  Alex@Example.com  " })
	assert.equal(parsed.ok, true)
	if (!parsed.ok) return
	assert.equal(parsed.spam, false)
	assert.equal(parsed.value.email, "alex@example.com")
})

test("a filled honeypot is marked spam without failing validation", () => {
	const parsed = parseTipsSignup({
		email: "alex@example.com",
		website: "https://spam.test",
	})
	assert.equal(parsed.ok, true)
	if (!parsed.ok) return
	assert.equal(parsed.spam, true)
	assert.equal(parsed.value.email, "alex@example.com")
})

test("missing or invalid email returns an error", () => {
	assert.equal(parseTipsSignup({}).ok, false)
	assert.equal(parseTipsSignup({ email: "not-an-email" }).ok, false)
})

test("the visible form stays hidden when storage is not ready", () => {
	setWorkerDb(null)
	assert.equal(tipsSignupStorageReady(), false)
	const hidden = renderToStaticMarkup(
		createElement(TipsSignupForm, {
			enabled: false,
			pathname: LEAKS_AND_LOGIC_PATH,
		}),
	)
	assert.equal(hidden, "")
	const shown = renderToStaticMarkup(
		createElement(TipsSignupForm, {
			enabled: true,
			pathname: LEAKS_AND_LOGIC_PATH,
		}),
	)
	assert.match(shown, /One plumbing tip a week/)
	assert.match(shown, /name="website"/)
	assert.match(shown, /name="email"/)
	assert.match(shown, /name="next"/)
	assert.match(shown, /id="tips-signup"/)
	assert.match(shown, /privacy-policy/)
	assert.doesNotMatch(shown, /master plumber/i)
})

test("no-JS return paths stay on the hub, articles, or Expert Tips archives", () => {
	assert.equal(tipsSignupReturnPath("/leaks-and-logic"), "/leaks-and-logic")
	assert.equal(
		tipsSignupReturnPath("/why-does-my-sink-smell-like-sewer"),
		"/why-does-my-sink-smell-like-sewer",
	)
	assert.equal(tipsSignupReturnPath("/expert-tips"), "/expert-tips")
	assert.equal(
		tipsSignupReturnPath("/expert-tips/popular"),
		"/expert-tips/popular",
	)
	assert.equal(tipsSignupReturnPath("/category/plumbing"), "/category/plumbing")
	assert.equal(tipsSignupReturnPath("/tag/septic"), "/tag/septic")
	assert.equal(
		tipsSignupReturnPath("https://evil.example/"),
		"/leaks-and-logic",
	)
	assert.equal(tipsSignupReturnPath("/contact"), "/leaks-and-logic")
	assert.equal(tipsSignupReturnPath("/category/../contact"), "/leaks-and-logic")
	assert.equal(
		tipsSignupReturnHref("/leaks-and-logic", "saved"),
		"/leaks-and-logic?tips=saved#tips-signup",
	)
	assert.equal(tipsSignupResultFromQuery("saved"), "saved")
	assert.equal(tipsSignupResultFromQuery("nope"), null)
})

test("D1 stores a signup and ignores a duplicate email", async () => {
	const db = new MemoryD1Database()
	setWorkerDb(db)
	try {
		assert.equal(tipsSignupStorageReady(), true)
		const first = await storeTipsSignup({ email: "alex@example.com" })
		assert.deepEqual(first, { ok: true })
		assert.equal(db.tips.length, 1)
		assert.equal(db.tips[0]?.email, "alex@example.com")
		const payload = JSON.parse(db.tips[0]?.payload ?? "{}") as {
			email?: string
			receivedAt?: string
		}
		assert.equal(payload.email, "alex@example.com")
		assert.equal(typeof payload.receivedAt, "string")

		const duplicate = await storeTipsSignup({ email: "alex@example.com" })
		assert.deepEqual(duplicate, { ok: true })
		assert.equal(db.tips.length, 1)
	} finally {
		setWorkerDb(null)
	}
})

test("tips signup is unavailable without D1 and upstream on D1 errors", async () => {
	setWorkerDb(null)
	assert.deepEqual(await storeTipsSignup({ email: "alex@example.com" }), {
		ok: false,
		reason: "unavailable",
	})

	const db = new MemoryD1Database()
	db.failNext = true
	setWorkerDb(db)
	try {
		assert.deepEqual(await storeTipsSignup({ email: "alex@example.com" }), {
			ok: false,
			reason: "upstream",
		})
	} finally {
		setWorkerDb(null)
	}
})

test("applyWorkerBindings stores the D1 binding for later requests", () => {
	const db = new MemoryD1Database()
	applyWorkerBindings({ DB: db })
	try {
		assert.equal(tipsSignupStorageReady(), true)
	} finally {
		setWorkerDb(null)
	}
	applyWorkerBindings({ DB: undefined })
	assert.equal(tipsSignupStorageReady(), false)
})

test("a redirected signup result is visible in server HTML without JavaScript", () => {
	const saved = renderToStaticMarkup(
		createElement(TipsSignupForm, {
			enabled: true,
			initialResult: "saved",
			pathname: LEAKS_AND_LOGIC_PATH,
		}),
	)
	assert.ok(saved.includes(tipsSignupSuccessCopy), saved)
	const failed = renderToStaticMarkup(
		createElement(TipsSignupForm, {
			enabled: true,
			initialResult: "error",
			pathname: LEAKS_AND_LOGIC_PATH,
		}),
	)
	assert.ok(failed.includes(tipsSignupUnavailableCopy), failed)
})
