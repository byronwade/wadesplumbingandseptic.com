import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CompactBusinessFacts } from "../../components/business-facts"
import { ContactCta } from "../../components/contact-cta"
import { ContactLead } from "../../components/contact-lead"
import { ContentConversionCta } from "../../components/content-conversion-cta"
import {
	ContactHeroActions,
	ContentHero,
	HeroContactLead,
} from "../../components/content-hero"
import { LeadActions } from "../../components/lead-actions"
import { OnThisPage } from "../../components/on-this-page"
import { QuoteCallEmail } from "../../components/quote-call-email"
import { normalizeConversion } from "../../lib/content-conversion"
import { contactInfo } from "../../lib/contact"
import { serviceGroups } from "../../lib/home-content"
import {
	callForFreeQuoteLabel,
	factLinks,
	freeQuoteCtaLabel,
	freeQuoteHref,
	weekdayHoursPhrase,
} from "../../lib/public-facts"
import { getCityServiceLinksForService } from "../../lib/city-service-pages"
import { compactJumpLabel, uniqueJumps } from "../../lib/page-jumps"
import { mobilePopularServices } from "../../lib/navigation"
import { siteConfig } from "../../lib/site"

function renderLead() {
	return renderToStaticMarkup(createElement(LeadActions, { quoteArrow: true }))
}

test("facts quote CTA deep-links to the quote form; construction points at the service page", () => {
	assert.equal(
		factLinks.find((item) => item.title === "Request a free quote")?.href,
		freeQuoteHref,
	)
	assert.equal(
		serviceGroups.find(
			(group) => group.linkLabel === "New construction plumbing",
		)?.href,
		"/service-offerings/new-construction-plumbing",
	)
	assert.equal(
		serviceGroups.find((group) => group.linkLabel === "Residential plumbing")
			?.href,
		"/service-offerings/residential-plumbing",
	)
	assert.equal(
		serviceGroups.find((group) => group.linkLabel === "Commercial services")
			?.href,
		"/service-category/commercial",
	)
})

test("lead actions keep Get a Free Quote as the primary button", () => {
	const html = renderLead()
	const quoteIndex = html.indexOf(freeQuoteCtaLabel)
	const callIndex = html.indexOf(`href="${contactInfo.phoneHref}"`)
	assert.ok(quoteIndex !== -1 && callIndex !== -1, html)
	assert.ok(
		quoteIndex < callIndex,
		"quote CTA should come before the call button",
	)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
	assert.doesNotMatch(html, new RegExp(callForFreeQuoteLabel))
})

test("catalog heroes stay Quote-first with a working Call path", () => {
	const html = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "Plumbing and septic services for Santa Cruz County.",
			indexKind: "service",
			title: "Plumbing & Septic Services",
			variant: "index",
		}),
	)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
	assert.ok(
		html.indexOf(freeQuoteCtaLabel) <
			html.indexOf(`href="${siteConfig.phoneHref}"`),
		html,
	)
})

test("the call-or-email block has phone, email, hours, and no form", () => {
	const html = renderToStaticMarkup(createElement(QuoteCallEmail))
	assert.equal(html.includes('action="/api/quote"'), false, html)
	assert.ok(html.includes(`href="${contactInfo.phoneHref}"`), html)
	assert.ok(html.includes(contactInfo.phoneDisplay), html)
	assert.ok(html.includes(`href="${contactInfo.emailHref}"`), html)
	assert.ok(html.includes(contactInfo.email), html)
	assert.ok(html.includes(weekdayHoursPhrase()), html)
	assert.ok(html.includes("min-w-0"), html)
	assert.doesNotMatch(html, /Satisfaction guaranteed|Since 2005|Fast response/)
	assert.doesNotMatch(html, /24\/7|emergency|pumping/i)
	assert.doesNotMatch(html, /\$\d/)
})

test("page-end conversion bands stay Quote-first with a Call path", () => {
	const conversion = normalizeConversion(null, {
		slug: "drain-cleaning",
		title: "Drain Cleaning in Santa Cruz County",
		description: "Drain cleaning for Santa Cruz County homes.",
	})
	const html = renderToStaticMarkup(
		createElement(ContentConversionCta, {
			conversion,
		}),
	)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
	assert.ok(
		html.indexOf(freeQuoteCtaLabel) <
			html.indexOf(`href="${contactInfo.phoneHref}"`),
		html,
	)
})

test("contact lead swaps the form for call-or-email when quote email is down", () => {
	const ready = renderToStaticMarkup(
		createElement(ContactLead, { quoteEmailReady: true }),
	)
	assert.ok(ready.includes('id="quote"'), ready)
	assert.ok(
		ready.indexOf('id="quote"') < ready.indexOf("Tell us what you need"),
		"quote hash must include the heading so /contact#quote is not clipped by the header",
	)
	assert.ok(ready.includes("Tell us what you need"), ready)
	assert.ok(ready.includes('action="/api/quote"'), ready)
	assert.ok(ready.includes('aria-label="Free quote request"'), ready)
	assert.ok(ready.includes(freeQuoteCtaLabel), ready)

	const paused = renderToStaticMarkup(
		createElement(ContactLead, { quoteEmailReady: false }),
	)
	assert.ok(paused.includes('id="quote"'), paused)
	assert.ok(
		paused.indexOf('id="quote"') < paused.indexOf(callForFreeQuoteLabel),
		"paused quote hash must include Call for a free quote",
	)
	assert.equal(paused.includes('action="/api/quote"'), false, paused)
	assert.ok(paused.includes(callForFreeQuoteLabel), paused)
	assert.ok(paused.includes(`href="${contactInfo.phoneHref}"`), paused)
	assert.ok(paused.includes(`href="${contactInfo.emailHref}"`), paused)
	assert.ok(paused.includes(contactInfo.hours), paused)
	assert.ok(paused.includes(weekdayHoursPhrase()), paused)
	assert.doesNotMatch(paused, /Tell us what you need/)
})

test("compact facts keep Call, Free Quote, and email when the form is hidden", () => {
	const ready = renderToStaticMarkup(
		createElement(CompactBusinessFacts, { quoteEmailReady: true }),
	)
	assert.ok(ready.includes(`href="${freeQuoteHref}"`), ready)
	assert.ok(ready.includes("request a free quote"), ready)

	const paused = renderToStaticMarkup(
		createElement(CompactBusinessFacts, { quoteEmailReady: false }),
	)
	assert.ok(paused.includes(`href="${freeQuoteHref}"`), paused)
	assert.ok(paused.includes("request a free quote"), paused)
	assert.ok(paused.includes(`href="${siteConfig.phoneHref}"`), paused)
	assert.ok(paused.includes(`href="${contactInfo.emailHref}"`), paused)
	assert.ok(paused.includes(siteConfig.email), paused)
	assert.ok(paused.includes("min-h-11"), paused)
})

test("contact CTA copy keeps Call or request a free quote", () => {
	const html = renderToStaticMarkup(createElement(ContactCta))
	assert.ok(html.includes("Call or request a free quote"), html)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
})

test("article heroes put Call and Free Quote above the fold on guides", () => {
	const html = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "How to maintain a septic system in Santa Cruz County.",
			image: "/images/work/engineered-septic-hero.webp",
			title: "Septic System Maintenance in Santa Cruz County",
			variant: "article",
		}),
	)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
	assert.ok(
		html.indexOf(freeQuoteCtaLabel) <
			html.indexOf(`href="${siteConfig.phoneHref}"`),
		html,
	)
	assert.ok(
		html.indexOf(freeQuoteCtaLabel) < html.indexOf("hero-article-media"),
		"Call and Get a Free Quote must stay above the guide photo",
	)
	assert.match(html, /fetchPriority="high"/i)
	assert.match(html, /rel="preload"/)
	assert.match(html, /loading="eager"/)
})

test("editorial page heroes skip decorative photos so type stays the LCP", () => {
	const html = renderToStaticMarkup(
		createElement(ContentHero, {
			description: "Plumbing and septic for Santa Cruz, CA.",
			image: "/images/locations/santa-cruz-redwoods.webp",
			title: "Santa Cruz, CA Plumbing & Septic Services",
			variant: "page",
		}),
	)
	assert.doesNotMatch(html, /opacity-35/)
	assert.doesNotMatch(html, /fetchPriority="high"/i)
	assert.doesNotMatch(html, /rel="preload"/)
	assert.doesNotMatch(html, /<img\b/)
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
})

test("contact heroes put Call and Email in the first screen with live tel and mailto", () => {
	const html = renderToStaticMarkup(
		createElement(ContentHero, {
			actions: createElement(ContactHeroActions),
			compact: true,
			description: createElement(HeroContactLead),
			showActions: false,
			title: "Contact Us",
			variant: "page",
		}),
	)
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
	assert.ok(html.includes(`href="${contactInfo.emailHref}"`), html)
	assert.ok(html.includes(siteConfig.phone), html)
	assert.ok(html.includes(siteConfig.email), html)
	assert.ok(html.includes("Email us"), html)
	assert.ok(html.includes('aria-current="page"'), html)
	assert.ok(html.includes("Contact Us"), html)
	assert.doesNotMatch(html, /hidden min-w-0 items-center gap-1.5 sm:flex/)
	assert.doesNotMatch(html, /--call-bar-h/)
})

test("on-this-page jump nav appears with three or more sections", () => {
	const html = renderToStaticMarkup(
		createElement(OnThisPage, {
			items: [
				{ id: "what-we-do", label: "What we do" },
				{ id: "local-details", label: "Local details" },
				{ id: "get-a-quote", label: "Quote" },
			],
		}),
	)
	assert.ok(html.includes("On this page"), html)
	assert.ok(html.includes("on-this-page-scroller"), html)
	assert.ok(html.includes(">Quote</a>"), html)
	assert.doesNotMatch(
		fs.readFileSync("components/on-this-page.tsx", "utf8"),
		/^["']use client["']/,
		"OnThisPage must stay a zero-JS Server Component",
	)
	assert.ok(html.includes('href="#what-we-do"'), html)
	assert.ok(html.includes('href="#get-a-quote"'), html)
	assert.equal(
		renderToStaticMarkup(
			createElement(OnThisPage, {
				items: [
					{ id: "one", label: "One" },
					{ id: "two", label: "Two" },
				],
			}),
		),
		"",
	)
	const mobileOnly = renderToStaticMarkup(
		createElement(OnThisPage, {
			hiddenOnDesktop: true,
			items: [
				{ id: "what-we-do", label: "What we do" },
				{ id: "local-details", label: "Local details" },
				{ id: "get-a-quote", label: "Quote" },
			],
		}),
	)
	assert.match(mobileOnly, /on-this-page-mobile/)
	assert.match(mobileOnly, /lg:hidden/)
})

test("jump labels stay short and distinct", () => {
	assert.equal(compactJumpLabel("Frequently Asked Questions"), "FAQ")
	assert.equal(compactJumpLabel("What we do"), "What we do")
	assert.equal(compactJumpLabel("What we do not do"), "Not offered")
	assert.equal(
		compactJumpLabel(
			"City sewer to Neary Lagoon, city water, remaining edge tanks",
		),
		"Local details",
	)
	assert.equal(
		compactJumpLabel("City permits, city water, remaining edge tanks"),
		"Permits",
	)
	assert.equal(
		compactJumpLabel("Septic installation with your engineer"),
		"Septic",
	)
	assert.equal(
		compactJumpLabel("Coastal weather, roots, and hillside laterals"),
		"Conditions",
	)
	assert.ok(compactJumpLabel("Permits, grease, wipes, and roots").length <= 22)
	assert.equal(compactJumpLabel("Pricing and what a job costs"), "Pricing")
	assert.equal(compactJumpLabel("What a job costs"), "Pricing")
	assert.equal(compactJumpLabel("Get a quote"), "Quote")
	assert.equal(compactJumpLabel("Request a free quote"), "Quote")
})

test("jump nav pins quote and local links instead of dropping them at the cap", () => {
	const jumps = uniqueJumps([
		{ id: "what-we-do", label: "What we do" },
		{ id: "issues", label: "Issues" },
		{ id: "process", label: "Process" },
		{ id: "permits", label: "Permits" },
		{ id: "conditions", label: "Conditions" },
		{ id: "faq", label: "FAQ" },
		{ id: "sources", label: "Sources" },
		{ id: "not-offered", label: "Not offered" },
		{ id: "local-pages", label: "Local details" },
		{ id: "towns-we-serve", label: "Towns" },
		{ id: "get-a-quote", label: "Quote" },
	])
	assert.equal(jumps.length, 7)
	assert.deepEqual(jumps.map((item) => item.id).slice(-3), [
		"local-pages",
		"towns-we-serve",
		"get-a-quote",
	])
	assert.ok(jumps.some((item) => item.id === "get-a-quote"))
})

test("a pricing heading does not steal the quote jump label", () => {
	const jumps = uniqueJumps([
		{ id: "what-a-job-costs", label: compactJumpLabel("What a job costs") },
		{ id: "faq", label: "FAQ" },
		{ id: "process", label: "Process" },
		{ id: "get-a-quote", label: compactJumpLabel("Quote") },
	])
	assert.equal(
		jumps.find((item) => item.id === "what-a-job-costs")?.label,
		"Pricing",
	)
	assert.equal(jumps.find((item) => item.id === "get-a-quote")?.label, "Quote")
})

test("service jump nav omits local details when the service has no city spokes", () => {
	assert.equal(getCityServiceLinksForService("residential-plumbing").length, 0)
	assert.ok(getCityServiceLinksForService("drain-cleaning").length > 0)
	const landing = fs.readFileSync("components/service-landing-page.tsx", "utf8")
	assert.match(landing, /getCityServiceLinksForService\(service\.slug\)/)
	assert.match(landing, /localPages\.length/)
})

test("mobile popular services lead with drain cleaning and water heaters", () => {
	assert.equal(mobilePopularServices[0]?.label, "Drain Cleaning")
	assert.equal(mobilePopularServices[1]?.label, "Water Heaters")
	assert.ok(
		mobilePopularServices.some((item) => item.label === "Hydro Jetting"),
	)
})
