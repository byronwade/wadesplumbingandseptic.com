import assert from "node:assert/strict"
import test from "node:test"
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server"

import { catchAllPrefixBypasses, siteRedirects } from "../../config/redirects"

function isParameterized(source: string) {
	return source.includes(":") || source.includes("*")
}

function pathSegments(source: string) {
	return source.replace(/\/$/, "").split("/").filter(Boolean)
}

const exactRedirects = siteRedirects.filter(
	(rule) => !rule.has?.length && !isParameterized(rule.source),
)
const exactBySource = new Map(
	exactRedirects.map((rule) => [rule.source, rule.destination]),
)

test("catch-all prefix bypasses cover every one-segment redirect", () => {
	const oneSegment = exactRedirects.filter(
		(rule) => pathSegments(rule.source).length === 1,
	)
	assert.ok(oneSegment.length > 10, "expected retired one-segment slugs")
	for (const rule of oneSegment) {
		for (const prefix of ["/lp", "/expert-tips"]) {
			const from = `${prefix}${rule.source}`
			assert.equal(
				exactBySource.get(from),
				rule.destination,
				`${from} must skip ${rule.source} and land on ${rule.destination}`,
			)
		}
	}
	assert.ok(catchAllPrefixBypasses(exactRedirects).length === 0)
})

test("WordPress /lp and /expert-tips prefixes land in one hop", async () => {
	const { default: nextConfig } = await import("../../next.config")
	const probes = [
		["/lp/emergency-plumber-santa-cruz-county", "/contact"],
		["/expert-tips/emergency-plumber-santa-cruz-county", "/contact"],
		["/lp/about", "/about-us"],
		["/expert-tips/about", "/about-us"],
		["/lp/blog", "/expert-tips"],
		["/expert-tips/blog", "/expert-tips"],
		["/lp/contact-us", "/contact"],
		["/lp/downloads", "/expert-tips"],
		["/lp/homeowner-portal", "/maintenance-guide"],
		[
			"/lp/septic-pumping-essentials-santa-cruz",
			"/service-offerings/septic-tank-inspection-and-assessment",
		],
		[
			"/lp/septic-replacement-santa-cruz",
			"/service-offerings/septic-system-installation",
		],
		[
			"/lp/seasonal-septic-maintenance-santa-cruz",
			"/septic-system-seasonal-maintenance-santa-cruz",
		],
		["/lp/pickens-county-ga", "/service-areas"],
		[
			"/lp/navigating-the-maze-how-to-locate-trustworthy-plumbing-services-nearby",
			"/how-to-locate-trustworthy-plumbing-services-nearby",
		],
		[
			"/lp/septic-replacement-santa-cruz.md",
			"/service-offerings/septic-system-installation.md",
		],
	] as const

	for (const [from, destination] of probes) {
		const response = await unstable_getResponseFromNextConfig({
			url: `https://example.com${from}`,
			nextConfig,
		})
		assert.equal(response.status, 308, from)
		assert.equal(
			response.headers.get("location"),
			`https://example.com${destination}`,
			from,
		)
		if (destination.startsWith("http")) continue
		const second = await unstable_getResponseFromNextConfig({
			url: `https://example.com${destination}`,
			nextConfig,
		})
		assert.equal(
			second.headers.get("location"),
			null,
			`${from} still chains through ${destination} -> ${second.headers.get("location")}`,
		)
	}
})

test("Google Search Console HTML verification file is not redirected", async () => {
	const { default: nextConfig } = await import("../../next.config")
	const response = await unstable_getResponseFromNextConfig({
		url: "https://www.wadesplumbingandseptic.com/google9923d8f225157eab.html",
		nextConfig,
	})
	assert.equal(response.headers.get("location"), null)
	assert.ok(
		response.status < 300 || response.status >= 400,
		`GSC verification file must not redirect, got ${response.status}`,
	)
})

test("exact redirect destinations are not themselves exact redirect sources", () => {
	const chains = exactRedirects.flatMap((rule) => {
		if (typeof rule.destination !== "string") return []
		if (rule.destination.startsWith("http")) return []
		const next = exactBySource.get(rule.destination)
		return next ? [`${rule.source} -> ${rule.destination} -> ${next}`] : []
	})
	assert.deepEqual(chains, [])
})
