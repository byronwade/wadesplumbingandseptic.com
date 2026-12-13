import assert from "node:assert/strict"
import test from "node:test"

import { contactInfo } from "../../lib/contact"
import { freeQuoteHref } from "../../lib/public-facts"
import {
	beginQuoteOverlayNav,
	completeQuoteOverlayNav,
	followQuoteHref,
	handleQuoteCtaClick,
	isModifiedClick,
} from "../../lib/quote-nav"
import {
	formatQuoteEmail,
	canAcceptWithoutMailer,
	isValidUsPhone,
	parseQuoteRequest,
	phoneDigits,
	quoteDefaultFrom,
	quoteEmailConfigured,
	quoteFormErrorFromQuery,
	quoteInvalidCopy,
	quoteSuccessCopy,
	quoteUnavailableCopy,
	type QuoteTownOption,
} from "../../lib/quote-request"
import { siteConfig } from "../../lib/site"

const towns: QuoteTownOption[] = [
	{ name: "Santa Cruz", slug: "santa-cruz" },
	{ name: "Felton", slug: "felton" },
]

const valid = {
	name: "Alex Rivera",
	phone: "831.225.0000",
	email: "alex@example.com",
	address: "123 Pine Street",
	town: "felton",
	message: "Slow kitchen drain and a septic alarm light.",
}

test("valid US phone numbers keep ten or eleven digits", () => {
	assert.equal(phoneDigits("(831) 225-0000"), "8312250000")
	assert.equal(isValidUsPhone("831.225.0000"), true)
	assert.equal(isValidUsPhone("+1 831 225 0000"), true)
	assert.equal(isValidUsPhone("123"), false)
	assert.equal(isValidUsPhone("011-555-0000"), false)
})

test("a complete request maps the town slug and keeps the note", () => {
	const parsed = parseQuoteRequest(valid, towns)
	assert.equal(parsed.ok, true)
	if (!parsed.ok) return
	assert.equal(parsed.spam, false)
	assert.equal(parsed.value.town, "Felton")
	assert.equal(parsed.value.email, "alex@example.com")
	assert.equal(parsed.value.address, "123 Pine Street")
	assert.match(formatQuoteEmail(parsed.value), /Slow kitchen drain/)
	assert.match(formatQuoteEmail(parsed.value), /123 Pine Street/)
})

test("unknown towns are dropped instead of blocking the request", () => {
	const parsed = parseQuoteRequest({ ...valid, town: "not-a-town" }, towns)
	assert.equal(parsed.ok, true)
	if (!parsed.ok) return
	assert.equal(parsed.value.town, "")
})

test("missing name, phone, or message return field errors", () => {
	const parsed = parseQuoteRequest(
		{ name: "A", phone: "123", email: "", town: "", message: "Too short" },
		towns,
	)
	assert.equal(parsed.ok, false)
	if (parsed.ok) return
	assert.ok(parsed.errors.name)
	assert.ok(parsed.errors.phone)
	assert.ok(parsed.errors.message)
	assert.equal(parsed.errors.email, undefined)
})

test("email is optional, and a bad address is rejected", () => {
	const blank = parseQuoteRequest({ ...valid, email: "" }, towns)
	assert.equal(blank.ok, true)
	const bad = parseQuoteRequest({ ...valid, email: "not-an-email" }, towns)
	assert.equal(bad.ok, false)
	if (bad.ok) return
	assert.ok(bad.errors.email)
})

test("street address is optional, and a URL is rejected", () => {
	const blank = parseQuoteRequest({ ...valid, address: "" }, towns)
	assert.equal(blank.ok, true)
	if (blank.ok) assert.equal(blank.value.address, "")
	const omitted = parseQuoteRequest(
		{
			name: valid.name,
			phone: valid.phone,
			email: valid.email,
			town: valid.town,
			message: valid.message,
		},
		towns,
	)
	assert.equal(omitted.ok, true)
	if (omitted.ok) {
		assert.equal(omitted.value.address, "")
		assert.match(formatQuoteEmail(omitted.value), /Address: \(not provided\)/)
	}
	const bad = parseQuoteRequest(
		{ ...valid, address: "https://spam.test" },
		towns,
	)
	assert.equal(bad.ok, false)
	if (bad.ok) return
	assert.ok(bad.errors.address)
})

test("a filled honeypot is marked spam without failing validation", () => {
	const parsed = parseQuoteRequest(
		{ ...valid, website: "https://spam.test" },
		towns,
	)
	assert.equal(parsed.ok, true)
	if (!parsed.ok) return
	assert.equal(parsed.spam, true)
})

test("only Vercel Production requires a mailer", () => {
	assert.equal(canAcceptWithoutMailer(undefined), true)
	assert.equal(canAcceptWithoutMailer("preview"), true)
	assert.equal(canAcceptWithoutMailer("production"), false)
})

test("quote email is configured when the key exists or this is not Vercel Production", () => {
	assert.equal(quoteEmailConfigured("present", "production"), true)
	assert.equal(quoteEmailConfigured("present", "preview"), true)
	assert.equal(quoteEmailConfigured("", "preview"), true)
	assert.equal(quoteEmailConfigured("", undefined), true)
	assert.equal(quoteEmailConfigured("", "production"), false)
})

test("success and fallback copy stay inside confirmed facts", () => {
	assert.match(quoteSuccessCopy.body, new RegExp(siteConfig.hours))
	assert.match(
		quoteSuccessCopy.body,
		new RegExp(siteConfig.phone.replaceAll(".", "\\.")),
	)
	assert.match(
		quoteUnavailableCopy,
		new RegExp(contactInfo.phoneDisplay.replaceAll(".", "\\.")),
	)
	assert.match(
		quoteInvalidCopy,
		new RegExp(contactInfo.phoneDisplay.replaceAll(".", "\\.")),
	)
	assert.match(quoteUnavailableCopy, new RegExp(contactInfo.email))
	for (const text of [
		quoteSuccessCopy.title,
		quoteSuccessCopy.body,
		quoteUnavailableCopy,
		quoteInvalidCopy,
		quoteDefaultFrom,
	]) {
		assert.doesNotMatch(
			text,
			/Satisfaction guaranteed|Since 2005|Fast response|24\/7|emergency/i,
		)
		assert.doesNotMatch(text, /\$\d/)
	}
})

test("quote email sends from the public support inbox by default", () => {
	assert.equal(quoteDefaultFrom, `${siteConfig.name} <${siteConfig.email}>`)
	assert.doesNotMatch(quoteDefaultFrom, /resend\.dev/)
})

test("no-JS redirects map to a visible form error", () => {
	assert.equal(quoteFormErrorFromQuery("error"), quoteUnavailableCopy)
	assert.equal(quoteFormErrorFromQuery("invalid"), quoteInvalidCopy)
	assert.equal(quoteFormErrorFromQuery(undefined), null)
	assert.equal(quoteFormErrorFromQuery(["error"]), quoteUnavailableCopy)
})

test("quote CTA clicks ignore modified and non-primary buttons", () => {
	const base = {
		altKey: false,
		button: 0,
		ctrlKey: false,
		metaKey: false,
		shiftKey: false,
	}
	assert.equal(isModifiedClick(base), false)
	assert.equal(isModifiedClick({ ...base, metaKey: true }), true)
	assert.equal(isModifiedClick({ ...base, button: 1 }), true)

	let prevented = false
	handleQuoteCtaClick({
		...base,
		metaKey: true,
		preventDefault() {
			prevented = true
		},
	})
	assert.equal(prevented, false)
})

test("followQuoteHref pushes the quote hash when the form is not on this page", () => {
	const pushed: string[] = []
	followQuoteHref(freeQuoteHref, (href) => {
		pushed.push(href)
	})
	assert.deepEqual(pushed, [freeQuoteHref])
	pushed.length = 0
	followQuoteHref("/services", (href) => {
		pushed.push(href)
	})
	assert.deepEqual(pushed, ["/services"])
})

test("followQuoteHref records quote and call actions for search", () => {
	const calls: unknown[][] = []
	const runtime = globalThis as unknown as {
		window?: {
			gtag?: (...args: unknown[]) => void
			location?: { pathname: string; hash: string }
		}
	}
	const previous = runtime.window
	runtime.window = {
		gtag: (...args: unknown[]) => {
			calls.push(args)
		},
		location: { pathname: "/", hash: "" },
	}
	try {
		followQuoteHref(freeQuoteHref, () => {})
		followQuoteHref(contactInfo.phoneHref, () => {})
		followQuoteHref("/services", () => {})
	} finally {
		runtime.window = previous
	}
	assert.deepEqual(calls, [
		["event", "generate_lead", { method: "quote", transport_type: "beacon" }],
		["event", "phone_call_click", { transport_type: "beacon" }],
	])
})

test("same-page search quote overlay still records generate_lead", () => {
	const calls: unknown[][] = []
	const runtime = globalThis as unknown as {
		window?: {
			gtag?: (...args: unknown[]) => void
			location?: { pathname: string }
		}
	}
	const previous = runtime.window
	runtime.window = {
		gtag: (...args: unknown[]) => {
			calls.push(args)
		},
		location: { pathname: "/contact" },
	}
	try {
		assert.equal(beginQuoteOverlayNav(freeQuoteHref), true)
		assert.equal(beginQuoteOverlayNav("/services"), false)
	} finally {
		runtime.window = previous
	}
	assert.deepEqual(calls, [
		["event", "generate_lead", { method: "quote", transport_type: "beacon" }],
	])
})

test("quote overlay nav waits for the contact page window", () => {
	assert.equal(beginQuoteOverlayNav(freeQuoteHref), false)
	assert.equal(beginQuoteOverlayNav("/services"), false)
	let prevented = false
	completeQuoteOverlayNav({
		preventDefault() {
			prevented = true
		},
	})
	assert.equal(prevented, true)
})
