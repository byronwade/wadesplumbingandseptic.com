import assert from "node:assert/strict"
import test from "node:test"

import {
	apexSiteUrlIssues,
	bannedCitationUrlIssues,
	citationLandingIsBlocked,
	emptyMarkdownAltIssues,
	extractMarkdownHttpLinks,
	followedCitationIssues,
	sameCitationDocument,
	skipLiveCitationHost,
} from "./citation-links"

test("markdown HTTP links keep label and href", () => {
	assert.deepEqual(
		extractMarkdownHttpLinks(
			"See [EPA septic](https://www.epa.gov/septic/how-septic-systems-work) and [call](tel:+18312254344).",
		),
		[
			{
				text: "EPA septic",
				href: "https://www.epa.gov/septic/how-septic-systems-work",
			},
		],
	)
})

test("apex site URLs are flagged; www is not", () => {
	assert.deepEqual(
		apexSiteUrlIssues("https://wadesplumbingandseptic.com/privacy-policy"),
		["apex site URL https://wadesplumbingandseptic.com/privacy-policy"],
	)
	assert.deepEqual(
		apexSiteUrlIssues("https://www.wadesplumbingandseptic.com/privacy-policy"),
		[],
	)
})

test("empty markdown image alts fail", () => {
	assert.deepEqual(emptyMarkdownAltIssues("![](/images/work/example.webp)"), [
		"empty image alt",
	])
	assert.deepEqual(
		emptyMarkdownAltIssues("![Pipe inspection](/images/work/example.webp)"),
		[],
	)
})

test("known dead citation URLs stay banned", () => {
	assert.ok(
		bannedCitationUrlIssues("https://ecode360.com/123#7.38").includes(
			"banned citation URL ecode360.com",
		),
	)
	assert.ok(
		bannedCitationUrlIssues(
			"https://bsesc.energy.gov/energy-basics/water-heaters-heat-pumps",
		).includes("banned citation URL bsesc.energy.gov"),
	)
	assert.ok(
		bannedCitationUrlIssues(
			"https://www.epa.gov/septic/how-your-septic-system-works",
		).includes("banned citation URL how-your-septic-system-works"),
	)
	assert.deepEqual(
		bannedCitationUrlIssues(
			"https://www.epa.gov/septic/how-septic-systems-work",
		),
		[],
	)
	assert.deepEqual(
		bannedCitationUrlIssues(
			"https://oatey.com/resources/project-guides/install-toilet-flange",
		),
		["oatey.com missing www"],
	)
	assert.deepEqual(
		bannedCitationUrlIssues(
			"https://www.oatey.com/resources/project-guides/install-toilet-flange",
		),
		[],
	)
	assert.ok(
		bannedCitationUrlIssues(
			"https://www.usgs.gov/faqs/do-you-have-information-about-water-hardness-united-states",
		).includes(
			"banned citation URL usgs.gov/faqs/do-you-have-information-about-water-hardness-united-states",
		),
	)
	assert.ok(
		bannedCitationUrlIssues(
			"https://www.townoftruckee.gov/DocumentCenter/View/118",
		).includes("banned citation URL townoftruckee.gov/DocumentCenter/View/118"),
	)
	assert.ok(
		bannedCitationUrlIssues(
			"https://www.epa.gov/lead/how-does-safe-drinking-water-act-limit-lead-pipes-plumbing-fittings-fixtures-faucets-solder",
		).includes(
			"banned citation URL how-does-safe-drinking-water-act-limit-lead-pipes",
		),
	)
})

test("host-only citation redirects are the same document", () => {
	assert.equal(
		sameCitationDocument(
			new URL("https://oatey.com/faqs"),
			new URL("https://www.oatey.com/faqs"),
		),
		true,
	)
	assert.equal(
		sameCitationDocument(
			new URL("https://www.epa.gov/septic/how-your-septic-system-works"),
			new URL("https://www.epa.gov/septic/how-septic-systems-work"),
		),
		false,
	)
	assert.equal(skipLiveCitationHost("www.wadesplumbingandseptic.com"), true)
	assert.equal(skipLiveCitationHost("www.epa.gov"), false)
})

test("followed citations must land on the same document after host-only hops", () => {
	assert.deepEqual(
		followedCitationIssues(
			new URL("https://example.org/source"),
			"https://www.example.org/",
			200,
		),
		["https://example.org/source: redirects to https://www.example.org/"],
	)
	assert.deepEqual(
		followedCitationIssues(
			new URL("https://oatey.com/faqs"),
			"https://www.oatey.com/faqs",
			200,
		),
		[],
	)
	assert.equal(
		citationLandingIsBlocked(
			new URL(
				"https://www.watsonville.gov/Error.aspx?aspxerrorpath=/150/Building-Division",
			),
		),
		true,
	)
	assert.deepEqual(
		followedCitationIssues(
			new URL("https://www.watsonville.gov/150/Building-Division"),
			"https://www.watsonville.gov/Error.aspx?aspxerrorpath=/150/Building-Division",
			200,
		),
		[],
	)
	assert.deepEqual(
		followedCitationIssues(
			new URL(
				"https://www.usgs.gov/water-science-school/science/hardness-water",
			),
			"https://www.usgs.gov/water-science-school/science/hardness-water",
			504,
		),
		[],
	)
})
