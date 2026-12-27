import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { GoogleAnalytics } from "../../components/google-analytics"
import { contactInfo } from "../../lib/contact"
import {
	DEFAULT_GA_MEASUREMENT_ID,
	gaBootScript,
	gaLoaderSrc,
	htmlIncludesGa4Tag,
	resolveGaMeasurementId,
} from "../../lib/ga"
import {
	leadEventFromAnchorHref,
	leadEventFromFormAction,
	leadEventFromFormSubmit,
	sendGaLeadEvent,
	type GaLeadEvent,
} from "../../lib/ga-lead-events"
import { freeQuoteHref } from "../../lib/public-facts"
import { siteConfig } from "../../lib/site"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, "../..")

test("production measurement ID is hardcoded and env override is optional", () => {
	assert.equal(DEFAULT_GA_MEASUREMENT_ID, "G-0XZEMVRJF1")
	assert.equal(resolveGaMeasurementId(undefined), DEFAULT_GA_MEASUREMENT_ID)
	assert.equal(resolveGaMeasurementId(""), DEFAULT_GA_MEASUREMENT_ID)
	assert.equal(resolveGaMeasurementId("   "), DEFAULT_GA_MEASUREMENT_ID)
	assert.equal(resolveGaMeasurementId("G-TESTONLY"), "G-TESTONLY")
	assert.equal(
		gaLoaderSrc(DEFAULT_GA_MEASUREMENT_ID),
		`https://www.googletagmanager.com/gtag/js?id=${DEFAULT_GA_MEASUREMENT_ID}`,
	)
})

test("root layout mounts GoogleAnalytics", () => {
	const layout = readFileSync(join(root, "src/routes/__root.tsx"), "utf8")
	assert.match(layout, /from "@\/components\/google-analytics"/)
	assert.match(layout, /<GoogleAnalytics\s*\/>/)
})

test("rendered GoogleAnalytics includes the async gtag loader and measurement ID", () => {
	const html = renderToStaticMarkup(createElement(GoogleAnalytics))
	assert.ok(
		htmlIncludesGa4Tag(html),
		`expected GA4 tag in rendered layout, got: ${html}`,
	)
	assert.ok(html.includes(gaLoaderSrc(DEFAULT_GA_MEASUREMENT_ID)), html)
	assert.doesNotMatch(
		html,
		/<script[^>]+src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-0XZEMVRJF1"/,
	)
	assert.doesNotMatch(html, /beforeInteractive/)
	assert.match(html, /gtag\('config','G-0XZEMVRJF1'/)
	assert.match(html, /allow_google_signals:false/)
	assert.match(html, /requestIdleCallback/)
	assert.match(html, /addEventListener\('load'/)
	assert.match(html, /pointerdown/)
	assert.match(html, /'click'/)
	assert.match(html, /phone_call_click/)
	assert.match(html, /transport_type:'beacon'/)
	assert.match(html, /header-mobile-panel/)
	assert.match(html, /hidePopover/)
})

test("gaBootScript queues config and loads gtag.js after idle or first input", () => {
	const boot = gaBootScript(DEFAULT_GA_MEASUREMENT_ID)
	assert.match(boot, /gtag\('config','G-0XZEMVRJF1'/)
	assert.match(boot, /allow_google_signals:false/)
	assert.match(boot, /allow_ad_personalization_signals:false/)
	assert.ok(boot.includes(gaLoaderSrc(DEFAULT_GA_MEASUREMENT_ID)))
	assert.match(boot, /requestIdleCallback/)
	assert.match(boot, /addEventListener\('load'/)
	assert.match(boot, /pointerdown/)
	assert.match(boot, /'click'/)
	assert.match(boot, /phone_call_click/)
	assert.match(boot, /transport_type:'beacon'/)
	assert.doesNotMatch(boot, /,'scroll'/)
	assert.doesNotMatch(boot, /beforeInteractive/)
})

test("htmlIncludesGa4Tag fails when the loader or ID is missing", () => {
	assert.equal(htmlIncludesGa4Tag(""), false)
	assert.equal(htmlIncludesGa4Tag("G-0XZEMVRJF1"), false)
	assert.equal(
		htmlIncludesGa4Tag("https://www.googletagmanager.com/gtag/js"),
		false,
	)
	assert.equal(
		htmlIncludesGa4Tag(
			`<script src="https://www.googletagmanager.com/gtag/js?id=${DEFAULT_GA_MEASUREMENT_ID}" async></script>`,
		),
		true,
	)
})

test("delegated lead events cover tel, mailto, /review, and the quote form", () => {
	assert.deepEqual(leadEventFromAnchorHref(contactInfo.phoneHref), {
		name: "phone_call_click",
		params: undefined,
	})
	assert.deepEqual(leadEventFromAnchorHref("TEL:+18312254344"), {
		name: "phone_call_click",
		params: undefined,
	})
	assert.deepEqual(leadEventFromAnchorHref(contactInfo.emailHref), {
		name: "email_click",
		params: undefined,
	})
	assert.deepEqual(leadEventFromAnchorHref("/review"), {
		name: "generate_lead",
		params: { method: "review" },
	})
	assert.deepEqual(
		leadEventFromAnchorHref(`${siteConfig.url}/review?source=footer`),
		{ name: "generate_lead", params: { method: "review" } },
	)
	assert.deepEqual(leadEventFromAnchorHref(freeQuoteHref), {
		name: "generate_lead",
		params: { method: "quote" },
	})
	assert.deepEqual(
		leadEventFromAnchorHref(`${siteConfig.url}${freeQuoteHref}`),
		{ name: "generate_lead", params: { method: "quote" } },
	)
	assert.deepEqual(leadEventFromFormAction("/api/quote"), {
		name: "generate_lead",
		params: { method: "form" },
	})
	assert.deepEqual(
		leadEventFromFormAction("https://example.com/search", "Free quote request"),
		{ name: "generate_lead", params: { method: "form" } },
	)
	assert.deepEqual(leadEventFromFormSubmit("/api/quote", null, false), {
		name: "generate_lead",
		params: { method: "form" },
	})
	assert.equal(leadEventFromFormSubmit("/api/quote", null, true), null)
})

test("lead events ignore unrelated links and never include PII params", () => {
	assert.equal(leadEventFromAnchorHref("/contact"), null)
	assert.equal(leadEventFromAnchorHref("/testimonials"), null)
	assert.equal(leadEventFromAnchorHref(siteConfig.googleReviewUrl), null)
	assert.equal(leadEventFromAnchorHref(siteConfig.googleBusinessUrl), null)
	assert.equal(leadEventFromFormAction("/search"), null)
	assert.equal(leadEventFromFormAction(null), null)
	assert.equal(leadEventFromAnchorHref(" "), null)

	const events: GaLeadEvent[] = [
		leadEventFromAnchorHref(contactInfo.phoneHref)!,
		leadEventFromAnchorHref(contactInfo.emailHref)!,
		leadEventFromAnchorHref("/review")!,
		leadEventFromFormAction("/api/quote")!,
	]
	for (const event of events) {
		const encoded = JSON.stringify(event)
		assert.doesNotMatch(encoded, /831\.225\.4344|\+18312254344/)
		assert.doesNotMatch(encoded, /support@wadesinc\.io/)
		assert.doesNotMatch(encoded, /mailto:/i)
		assert.doesNotMatch(encoded, /tel:/i)
	}
})

test("sendGaLeadEvent forwards names and method only", () => {
	const calls: unknown[][] = []
	const runtime = globalThis as unknown as {
		window?: { gtag?: (...args: unknown[]) => void }
	}
	const previous = runtime.window
	runtime.window = {
		gtag: (...args: unknown[]) => {
			calls.push(args)
		},
	}
	try {
		sendGaLeadEvent({ name: "phone_call_click", params: undefined })
		sendGaLeadEvent({
			name: "generate_lead",
			params: { method: "form" },
		})
	} finally {
		runtime.window = previous
	}
	assert.deepEqual(calls, [
		["event", "phone_call_click", { transport_type: "beacon" }],
		["event", "generate_lead", { method: "form", transport_type: "beacon" }],
	])
})

test("sendGaLeadEvent uses a beacon for quote CTA clicks", () => {
	const calls: unknown[][] = []
	const runtime = globalThis as unknown as {
		window?: { gtag?: (...args: unknown[]) => void }
	}
	const previous = runtime.window
	runtime.window = {
		gtag: (...args: unknown[]) => {
			calls.push(args)
		},
	}
	try {
		sendGaLeadEvent({
			name: "generate_lead",
			params: { method: "quote" },
		})
	} finally {
		runtime.window = previous
	}
	assert.deepEqual(calls, [
		["event", "generate_lead", { method: "quote", transport_type: "beacon" }],
	])
})

test("search and command menu quote actions go through followQuoteHref", () => {
	const search = readFileSync(
		join(root, "components/global-search.tsx"),
		"utf8",
	)
	const menu = readFileSync(join(root, "components/command-menu.tsx"), "utf8")
	const quoteNav = readFileSync(join(root, "lib/quote-nav.ts"), "utf8")
	assert.match(search, /followQuoteHref/)
	assert.match(menu, /followQuoteHref/)
	assert.match(quoteNav, /trackLeadHref/)
})

test("quote form fires generate_lead only after a successful API response", () => {
	const source = readFileSync(join(root, "components/quote-form.tsx"), "utf8")
	assert.match(source, /from "@\/lib\/ga-lead-events"/)
	assert.match(source, /sendGaLeadEvent\(QUOTE_FORM_LEAD_EVENT\)/)
	const successIndex = source.indexOf('setStatus("success")')
	const sendIndex = source.indexOf("sendGaLeadEvent(QUOTE_FORM_LEAD_EVENT)")
	assert.ok(successIndex !== -1 && sendIndex > successIndex)
})

test("privacy policy states Google Analytics cookies measure traffic", () => {
	const privacy = readFileSync(
		join(root, "content/pages/privacy-policy.md"),
		"utf8",
	)
	assert.match(privacy, /Google Analytics cookies to measure traffic/)
	assert.doesNotMatch(
		privacy,
		/remarketing|advertising cookie|ad personalization/i,
	)
})
