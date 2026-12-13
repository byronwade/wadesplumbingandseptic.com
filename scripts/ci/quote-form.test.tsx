import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { QuoteForm } from "../../components/quote-form"
import { contactInfo } from "../../lib/contact"
import { freeQuoteCtaLabel } from "../../lib/public-facts"
import { quoteSuccessCopy, quoteUnavailableCopy } from "../../lib/quote-request"
import { siteConfig } from "../../lib/site"

const html = renderToStaticMarkup(
	createElement(QuoteForm, {
		towns: [
			{ name: "Santa Cruz", slug: "santa-cruz" },
			{ name: "Felton", slug: "felton" },
		],
	}),
)

test("the quote form is usable in server HTML before JavaScript", () => {
	assert.ok(html.includes('action="/api/quote"'), html)
	assert.ok(html.includes('method="post"'), html)
	assert.ok(html.includes('name="name"'), html)
	assert.ok(html.includes('name="phone"'), html)
	assert.ok(html.includes('name="email"'), html)
	assert.ok(html.includes('name="address"'), html)
	assert.ok(html.includes('name="town"'), html)
	assert.ok(html.includes('name="message"'), html)
	assert.ok(html.includes('name="website"'), html)
	assert.ok(html.includes(">Name</label>"), html)
	assert.ok(html.includes(">Phone</label>"), html)
	assert.ok(html.includes("Street address"), html)
	assert.ok(html.includes('autoComplete="name"'), html)
	assert.ok(html.includes('autoComplete="tel"'), html)
	assert.ok(html.includes('autoComplete="email"'), html)
	assert.ok(html.includes('autoComplete="street-address"'), html)
	assert.ok(html.includes('autoComplete="address-level2"'), html)
	assert.ok(html.includes('type="tel"'), html)
	assert.ok(html.includes('type="email"'), html)
	assert.ok(html.includes('aria-required="true"'), html)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes("Quotes are free"), html)
	assert.ok(html.includes(siteConfig.pricing.split(",")[0]!), html)
	assert.ok(html.includes("aria-busy"), html)
	assert.ok(html.includes('aria-label="Free quote request"'), html)
	assert.ok(html.includes('aria-live="polite"'), html)
	assert.ok(html.includes("min-w-0"), html)
})

test("quote form copy does not invent prices, hours claims, or pumping", () => {
	assert.doesNotMatch(html, /Satisfaction guaranteed|Since 2005|Fast response/)
	assert.doesNotMatch(html, /24\/7|emergency|pumping/i)
	assert.doesNotMatch(html, /\$\d/)
})

test("the received state invites a Google review without inventing ratings", () => {
	const successHtml = renderToStaticMarkup(
		createElement(QuoteForm, {
			initialReceived: true,
			towns: [
				{ name: "Santa Cruz", slug: "santa-cruz" },
				{ name: "Felton", slug: "felton" },
			],
		}),
	)
	assert.ok(successHtml.includes(quoteSuccessCopy.title), successHtml)
	assert.ok(successHtml.includes('href="/review"'), successHtml)
	assert.ok(successHtml.includes("Leave us a Google review"), successHtml)
	assert.ok(successHtml.includes(siteConfig.googleBusinessUrl), successHtml)
	assert.doesNotMatch(
		successHtml,
		/★|star rating|AggregateRating|review count/i,
	)
})

test("a redirected failure is visible in server HTML without JavaScript", () => {
	const errorHtml = renderToStaticMarkup(
		createElement(QuoteForm, {
			initialError: quoteUnavailableCopy,
			towns: [
				{ name: "Santa Cruz", slug: "santa-cruz" },
				{ name: "Felton", slug: "felton" },
			],
		}),
	)
	assert.ok(errorHtml.includes(quoteUnavailableCopy), errorHtml)
	assert.ok(errorHtml.includes('role="alert"'), errorHtml)
	assert.ok(errorHtml.includes('tabindex="-1"'), errorHtml)
	assert.ok(errorHtml.includes('action="/api/quote"'), errorHtml)
	assert.ok(errorHtml.includes(`href="${contactInfo.phoneHref}"`), errorHtml)
	assert.ok(errorHtml.includes(`href="${contactInfo.emailHref}"`), errorHtml)
	assert.ok(errorHtml.includes("flex min-w-0 flex-col flex-wrap"), errorHtml)
})
