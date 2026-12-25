import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TipsSignupForm } from "../../components/tips-signup"
import { LEAKS_AND_LOGIC_PATH } from "../../lib/leaks-and-logic"
import {
	parseTipsSignup,
	tipsSignupResultFromQuery,
	tipsSignupReturnHref,
	tipsSignupReturnPath,
	tipsSignupStorageReady,
	tipsSignupSuccessCopy,
	tipsSignupUnavailableCopy,
} from "../../lib/tips-signup"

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
