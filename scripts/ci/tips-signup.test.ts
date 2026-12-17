import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TipsSignupForm } from "../../components/tips-signup"
import { parseTipsSignup, tipsSignupStorageReady } from "../../lib/tips-signup"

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
	assert.equal(
		tipsSignupStorageReady(),
		Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
	)
	const hidden = renderToStaticMarkup(
		createElement(TipsSignupForm, { enabled: false }),
	)
	assert.equal(hidden, "")
	const shown = renderToStaticMarkup(
		createElement(TipsSignupForm, { enabled: true }),
	)
	assert.match(shown, /One plumbing tip a week/)
	assert.match(shown, /name="website"/)
	assert.match(shown, /name="email"/)
	assert.match(shown, /privacy-policy/)
	assert.doesNotMatch(shown, /master plumber/i)
})
