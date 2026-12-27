import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CallButton } from "../../components/call-button"
import { CallLabel } from "../../components/call-label"
import { EmailButton } from "../../components/email-button"
import { buttonVariants } from "../../components/ui/button-variants"
import { MobileCallBar } from "../../components/mobile-call-bar"
import {
	EmailAddress,
	ProtectedContactLink,
	ProtectedEmailText,
	ProtectedPhoneText,
} from "../../components/protected-contact"
import { canonicalTelHref, contactInfo } from "../../lib/contact"
import { freeQuoteCtaLabel, freeQuoteHref } from "../../lib/public-facts"
import { siteConfig } from "../../lib/site"

const wrappableEmail = contactInfo.email.replace("@", "@<wbr/>")

for (const [kind, href, label] of [
	["phone", contactInfo.phoneHref, contactInfo.phoneDisplay],
	["email", contactInfo.emailHref, wrappableEmail],
	["vcard", contactInfo.vcardPath, "Save contact"],
] as const) {
	test(`${kind} links work in server HTML before JavaScript`, () => {
		const html = renderToStaticMarkup(
			createElement(ProtectedContactLink, { kind }),
		)
		assert.ok(html.includes(`href="${href}"`), html)
		assert.ok(html.includes(`>${label}</a>`), html)
	})
}

test("call controls preserve their accessible name and custom content", () => {
	const html = renderToStaticMarkup(
		createElement(
			ProtectedContactLink,
			{
				kind: "phone",
				ariaLabel: `Call ${contactInfo.phoneDisplay}`,
				className: "contact-action",
			},
			createElement("span", null, "Call to schedule"),
		),
	)
	assert.ok(html.includes(`href="${contactInfo.phoneHref}"`), html)
	assert.ok(
		html.includes(`aria-label="Call ${contactInfo.phoneDisplay}"`),
		html,
	)
	assert.ok(html.includes("<span>Call to schedule</span>"), html)
	assert.ok(html.includes('class="contact-action"'), html)
})

test("non-canonical tel markdown rewrites to the published phone href", () => {
	assert.equal(canonicalTelHref("tel:8312254344"), contactInfo.phoneHref)
	assert.equal(canonicalTelHref("tel:+18312254344"), contactInfo.phoneHref)
	assert.equal(canonicalTelHref("tel:5555555555"), null)
	assert.equal(canonicalTelHref("/contact"), null)
})

test("visible phone and email text are usable links without hydration", () => {
	const phone = renderToStaticMarkup(createElement(ProtectedPhoneText))
	const email = renderToStaticMarkup(createElement(ProtectedEmailText))
	assert.ok(phone.includes(`href="${contactInfo.phoneHref}"`), phone)
	assert.ok(email.includes(`href="${contactInfo.emailHref}"`), email)
	assert.ok(email.includes(`aria-label="Email ${contactInfo.email}"`), email)
})

// break-all split the address at any letter ("support@wadesin" / "c.io").
test("the email wraps only after the @, adding no characters", () => {
	const html = renderToStaticMarkup(createElement(EmailAddress))
	assert.equal(html.replaceAll("<wbr/>", ""), contactInfo.email)
	assert.equal(html, wrappableEmail)
	for (const name of [
		"components/contact-cta.tsx",
		"components/home-below-fold.tsx",
		"components/virtual-business-card.tsx",
	]) {
		assert.doesNotMatch(fs.readFileSync(name, "utf8"), /\bbreak-all\b/, name)
	}
})

function classOf(html: string) {
	return html.match(/class="([^"]*)"/)?.[1].split(" ") ?? []
}

const wholeNumber = `<span class="whitespace-nowrap">${contactInfo.phoneDisplay}</span>`

function visibleText(html: string) {
	return html
		.replace(/<[^>]+>/g, "")
		.replace(/\s+/g, " ")
		.trim()
}

// A flex-sibling icon narrows the label below the number's width at 200%
// text, which is what split "831.225.43 / 44". Inside the label it does not.
function iconIsInsideLabel(html: string) {
	const label = html.indexOf('<span class="min-w-0')
	return label !== -1 && html.indexOf("<svg") > label
}

test("call labels wrap before the phone number, with the icon beside Call", () => {
	const html = renderToStaticMarkup(
		createElement(CallLabel, { icon: createElement("svg") }),
	)
	assert.equal(visibleText(html), `Call ${contactInfo.phoneDisplay}`)
	assert.ok(html.includes(`<svg></svg>Call</span> ${wholeNumber}`), html)
	assert.ok(iconIsInsideLabel(html), html)
})

test("a number-only call label keeps the icon apart from the number", () => {
	const html = renderToStaticMarkup(
		createElement(CallLabel, {
			icon: createElement("svg"),
			label: contactInfo.phoneDisplay,
		}),
	)
	assert.ok(html.includes(`me-2"><svg></svg></span><wbr/>${wholeNumber}`), html)
})

test("call labels without the number render unchanged", () => {
	const html = renderToStaticMarkup(
		createElement(CallLabel, { label: "Call to schedule" }),
	)
	assert.equal(html, `<span class="min-w-0">Call to schedule</span>`)
})

test("call buttons wrap a long label instead of cutting off the number", () => {
	const html = renderToStaticMarkup(
		createElement(CallButton, {
			desktopLabel: `Call ${contactInfo.phoneDisplay}`,
			size: "lg",
		}),
	)
	const classes = classOf(html)
	assert.ok(html.includes(`Call</span> ${wholeNumber}`), html)
	assert.ok(iconIsInsideLabel(html), html)
	assert.ok(
		html.includes(`aria-label="Call ${contactInfo.phoneDisplay}"`),
		html,
	)
	assert.ok(!html.includes("truncate"), html)
	for (const cls of ["btn-wrap", "min-h-12"]) {
		assert.ok(classes.includes(cls), `${cls} missing: ${html}`)
	}
	for (const cls of ["h-12", "whitespace-nowrap"]) {
		assert.ok(!classes.includes(cls), `${cls} left in: ${html}`)
	}
})

test("header call buttons can keep their fixed one-line size", () => {
	const classes = classOf(
		renderToStaticMarkup(
			createElement(CallButton, {
				desktopLabel: contactInfo.phoneDisplay,
				size: "sm",
				wrap: false,
			}),
		),
	)
	assert.ok(classes.includes("btn-sm"), classes.join(" "))
	assert.ok(!classes.includes("btn-wrap"), classes.join(" "))
	assert.ok(!classes.includes("min-h-9"), classes.join(" "))
})

test("the cinematic hero reserves space for the sticky mobile call bar", () => {
	const css = fs.readFileSync("src/styles/globals.css", "utf8")
	assert.match(css, /--call-bar-h/)
	assert.match(
		css,
		/scroll-padding-top:\s*calc\(var\(--header-h\) \+ 0\.75rem\)/,
		"hash links must clear the sticky header",
	)
	assert.match(
		css,
		/html:has\(\.on-this-page\)\s*\{[^}]*scroll-padding-top:\s*calc\(var\(--header-h\) \+ var\(--page-jump-h\) \+ 0\.75rem\)/,
		"pages with jump nav must also clear the sticky On this page bar",
	)
	assert.match(
		css,
		/@media \(width >= 64rem\)\s*\{\s*html:has\(\.on-this-page-mobile\)\s*\{[^}]*--page-jump-h:\s*0px/,
		"desktop posts must not keep 60px of jump-bar scroll padding after the bar hides",
	)
	assert.doesNotMatch(
		css,
		/:target\s*\{[^}]*--header-offset/,
		"html scroll-padding already clears the header; :target must not add another header height",
	)
	assert.doesNotMatch(
		css,
		/\.prose h3,[\s\S]*scroll-margin-top:\s*var\(--header-offset\)/,
		"prose headings must not stack a second header offset on top of scroll-padding",
	)
	assert.doesNotMatch(
		fs.readFileSync("components/app-command-shell.tsx", "utf8"),
		/stopImmediatePropagation/,
		"same-page quote clicks must not block the mobile menu from closing",
	)
	assert.match(
		css,
		/100svh - var\(--header-h\) - var\(--call-bar-h\)/,
		"home hero min-height must clear the call bar",
	)
	assert.match(
		css,
		/@media \(width < 24rem\) \{[\s\S]*--call-bar-h: 8\.25rem;/,
		"stacked 360px call bar needs a taller reserved height",
	)
	const home = fs.readFileSync("src/routes/_site/index.tsx", "utf8")
	assert.match(home, /min-\[22\.5rem\]:grid-cols-2/)
	assert.doesNotMatch(home, /min-\[23rem\]:grid-cols-2/)
})

test("mobile touch targets keep jump pills, catalog links, map chrome, and the call bar tappable", () => {
	const css = fs.readFileSync("src/styles/globals.css", "utf8")
	assert.match(
		css,
		/\.page-jump-pill \{\s*min-height: min\(2\.5rem, 40px\);/,
		"jump pills must be 40px on phones and stay px-capped at 200% text",
	)
	assert.doesNotMatch(
		css,
		/\.on-this-page-scroller \{[\s\S]*?mask-image/,
		"jump pills must not fade when the list fits or is scrolled to the end",
	)
	assert.match(
		css,
		/\.catalog-a \{\s*min-height: 2\.5rem;/,
		"catalog list links must be at least 40px on phones",
	)
	assert.match(
		css,
		/@media \(pointer: coarse\)/,
		"MapLibre touch targets must apply on coarse pointers",
	)
	assert.match(
		css,
		/\.maplibregl-ctrl-group button,\s*\.maplibregl-ctrl-attrib-button,\s*\.map-ctrl-button \{[\s\S]*?min-height: 40px !important;/,
		"MapLibre controls must be at least 40px on touch devices",
	)
	assert.match(
		css,
		/\.mobile-call-bar \.btn,\s*\.mobile-call-bar \.btn-wrap \{[\s\S]*?min-height: 3rem;/,
		"sticky call bar buttons must stay at least 48px tall",
	)
	assert.doesNotMatch(
		css,
		/\.mobile-call-bar \.btn,\s*\.mobile-call-bar \.btn-wrap \{[^}]*(?<!min-)height:\s*3rem/,
		"sticky call bar must not lock a fixed 48px height",
	)
	assert.doesNotMatch(
		css,
		/\.mobile-call-bar \.btn,\s*\.mobile-call-bar \.btn-wrap \{[^}]*white-space:\s*nowrap/,
		"sticky call bar must let CallLabel wrap under enlarged text",
	)
	assert.match(
		css,
		/\.town-chip \{\s*display: inline-flex;\s*min-height: 2\.5rem;/,
		"town chips must be at least 40px tall",
	)
	const footer = fs.readFileSync("components/site-footer.tsx", "utf8")
	assert.match(
		footer,
		/min-h-11 items-center[\s\S]{0,220}kind="email"/,
		"footer email must keep a 44px tap target",
	)
	assert.match(
		footer,
		/inline-flex min-h-10 items-center[\s\S]*?byronwade\.com/,
		"footer byronwade.com credit must keep a 40px tap target on phones",
	)
})

test("mobile call bar keeps Call, Get a Free Quote, and hours in its HTML", () => {
	const html = renderToStaticMarkup(createElement(MobileCallBar))
	assert.ok(html.includes(`href="${siteConfig.phoneHref}"`), html)
	assert.ok(html.includes(`Call</span> ${wholeNumber}`), html)
	assert.ok(iconIsInsideLabel(html), html)
	assert.ok(visibleText(html).includes(`Call ${siteConfig.phone}`), html)
	assert.ok(html.includes(freeQuoteCtaLabel), html)
	assert.ok(html.includes(`href="${freeQuoteHref}"`), html)
	assert.ok(html.includes(siteConfig.hours), html)
	assert.ok(html.includes("min-h-[2lh]"), html)
	assert.ok(html.includes("grid-cols-1"), html)
	assert.ok(html.includes("min-[24rem]:grid-cols-2"), html)
	assert.ok(html.includes("max-[24rem]:sr-only"), html)
	assert.ok(html.includes("px-3 text-[13px]"), html)
	assert.ok(
		!html.includes("px-3 text-[13px] leading-none whitespace-nowrap"),
		html,
	)
	assert.ok(html.includes("whitespace-nowrap"), html)
	assert.ok(html.includes("text-[13px]"), html)
})

test("wrapping call buttons shed side padding only for enlarged text", () => {
	for (const size of ["lg", "xl"] as const) {
		const classes = buttonVariants({ size, wrap: true }).split(" ")
		assert.ok(
			classes.some((cls) =>
				/^px-\[min\(.*max\(0\.5rem,100vw_-_18rem\)\)\]$/.test(cls),
			),
			`${size}: ${classes.join(" ")}`,
		)
	}
})

// Hand-written "Call {phone}" text beside a flex icon breaks mid-number at
// enlarged text sizes; CallLabel does not.
test("email CTA is a mailto button with an accessible name", () => {
	const html = renderToStaticMarkup(createElement(EmailButton))
	assert.ok(html.includes(`href="${contactInfo.emailHref}"`), html)
	assert.ok(html.includes(`aria-label="Email ${contactInfo.email}"`), html)
	assert.ok(html.includes("Email us"), html)
})

test("call labels in app and components use CallLabel", () => {
	const offenders: string[] = []
	for (const dir of ["src", "components"]) {
		for (const file of fs.readdirSync(dir, { recursive: true }) as string[]) {
			if (!/\.tsx$/.test(file)) continue
			const source = fs.readFileSync(path.join(dir, file), "utf8")
			if (
				/>\s*Call \{(siteConfig\.phone|contactInfo\.phoneDisplay)\}/.test(
					source,
				)
			) {
				offenders.push(path.join(dir, file))
			}
		}
	}
	assert.deepEqual(offenders, [])
})
