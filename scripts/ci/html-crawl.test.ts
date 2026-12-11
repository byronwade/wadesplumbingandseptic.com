import assert from "node:assert/strict"
import test from "node:test"

import {
	blockingScriptSrcs,
	scriptSrcs,
	canonicalHref,
	classifyHref,
	extractBreadcrumbLabels,
	extractIds,
	extractImages,
	extractLinks,
	hasInterFontPreload,
	hasSuspenseLoadingFallback,
	headingCount,
	markdownAlternateHref,
	metaDescription,
	ogDescription,
	pageTitle,
	resolveInternalHref,
	siteHostKind,
	suspenseLoadingFallbacks,
	visibleFaqHeadings,
	visiblePageText,
} from "./html-crawl"

const sample = `
<html>
  <head>
    <title>Drain Cleaning | Wade's Plumbing &amp; Septic</title>
    <meta name="description" content="Drain cleaning in Santa Cruz County.">
    <meta property="og:description" content="Drain cleaning for Santa Cruz County homes.">
    <link rel="canonical" href="https://www.wadesplumbingandseptic.com/service-offerings/drain-cleaning">
    <script type="application/ld+json">{"@type":"Service"}</script>
  </head>
  <body>
    <h1>Drain Cleaning</h1>
    <a href="/contact#quote">Get a Free Quote</a>
    <a href="tel:+18312254344">Call 831.225.4344</a>
    <a href="https://example.com">External</a>
    <img src="/images/work/example.webp" alt="A plumber at a job site" width="1600" height="900">
    <section id="quote">Form</section>
  </body>
</html>
`

test("HTML inventory reads title, description, canonical, links, images, and ids", () => {
	assert.equal(
		pageTitle(sample),
		"Drain Cleaning | Wade's Plumbing &amp; Septic",
	)
	assert.equal(metaDescription(sample), "Drain cleaning in Santa Cruz County.")
	assert.equal(
		ogDescription(sample),
		"Drain cleaning for Santa Cruz County homes.",
	)
	assert.equal(
		canonicalHref(sample),
		"https://www.wadesplumbingandseptic.com/service-offerings/drain-cleaning",
	)
	const links = extractLinks(sample)
	assert.deepEqual(
		links.map((link) => link.href),
		["/contact#quote", "tel:+18312254344", "https://example.com"],
	)
	const images = extractImages(sample)
	assert.equal(images.length, 1)
	assert.equal(images[0]?.alt, "A plumber at a job site")
	assert.equal(images[0]?.width, "1600")
	assert.equal(images[0]?.fill, false)
	assert.ok(extractIds(sample).has("quote"))
	assert.equal(headingCount(sample), 1)
})

test("empty hrefs stay in the inventory so stripped Call Now links fail", () => {
	const links = extractLinks(
		'<a href="">Call Now 831.225.4344</a><a>no href attribute</a>',
	)
	assert.deepEqual(
		links.map((link) => ({ href: link.href, text: link.text })),
		[{ href: "", text: "Call Now 831.225.4344" }],
	)
	assert.equal(classifyHref("").kind, "empty")
	assert.equal(classifyHref("   ").kind, "empty")
	assert.equal(
		resolveInternalHref("", "/contact", "http://127.0.0.1:3000"),
		null,
	)
})

test("font preload helper accepts either attribute order", () => {
	assert.equal(
		hasInterFontPreload(
			'<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" />',
		),
		true,
	)
	assert.equal(
		hasInterFontPreload(
			'<link as="font" rel="preload" href="/fonts/inter-latin.woff2?dpl=x" />',
		),
		true,
	)
	assert.equal(
		hasInterFontPreload(
			'<link rel="preload" as="image" href="/fonts/inter-latin.woff2" />',
		),
		false,
	)
})

test("blocking script helper ignores async, defer, module, and nomodule", () => {
	const html = `
		<script src="/a.js" async></script>
		<script defer src="/b.js"></script>
		<script type="module" src="/c.js"></script>
		<script nomodule src="/d.js"></script>
		<script src="/e.js"></script>
	`
	assert.deepEqual(blockingScriptSrcs(html), ["/e.js"])
	assert.deepEqual(scriptSrcs(html), [
		"/a.js",
		"/b.js",
		"/c.js",
		"/d.js",
		"/e.js",
	])
})

test("visible page text ignores JSON-LD and decodes quotes in FAQ copy", () => {
	const html = `
		<script type="application/ld+json">{"@type":"FAQPage","mainEntity":[{"name":"Hidden?"}]}</script>
		<h2>What does Wade&apos;s Plumbing &amp; Septic do?</h2>
		<p>Quotes are free.</p>
	`
	const visible = visiblePageText(html)
	assert.equal(visible.includes("Hidden?"), false)
	assert.ok(visible.includes("What does Wade's Plumbing & Septic do?"))
})

test("JSON-LD script tags are not treated as visible links", () => {
	const html = `<script><a href="/missing">nope</a></script><a href="/contact">ok</a>`
	assert.deepEqual(
		extractLinks(html).map((link) => link.href),
		["/contact"],
	)
})

test("internal hrefs resolve hashes against the current page", () => {
	assert.equal(classifyHref("tel:+18312254344").kind, "tel")
	assert.equal(classifyHref("mailto:support@wadesinc.io").kind, "skip")
	assert.equal(classifyHref("#quote").kind, "fragment")
	assert.deepEqual(
		resolveInternalHref(
			"/contact#quote",
			"/expert-tips",
			"http://127.0.0.1:3000",
		),
		{ pathname: "/contact", hash: "quote", search: "" },
	)
	assert.deepEqual(
		resolveInternalHref("#quote", "/contact", "http://127.0.0.1:3000"),
		{ pathname: "/contact", hash: "quote" },
	)
	assert.equal(
		resolveInternalHref("https://example.com/x", "/", "http://127.0.0.1:3000")
			?.external,
		true,
	)
	assert.deepEqual(
		resolveInternalHref(
			"https://wadesplumbingandseptic.com/privacy-policy",
			"/",
			"http://127.0.0.1:3000",
		),
		{
			pathname: "/privacy-policy",
			hash: "",
			search: "",
			apex: true,
		},
	)
	assert.deepEqual(
		resolveInternalHref(
			"https://www.wadesplumbingandseptic.com/contact",
			"/",
			"http://127.0.0.1:3000",
		),
		{ pathname: "/contact", hash: "", search: "" },
	)
	assert.equal(siteHostKind("www.wadesplumbingandseptic.com"), "www")
	assert.equal(siteHostKind("wadesplumbingandseptic.com"), "apex")
	assert.equal(siteHostKind("example.com"), "other")
})

test("breadcrumb, markdown alternate, and FAQ heading helpers read the live markup", () => {
	const html = `
		<link rel="alternate" type="text/markdown" href="/felton.md">
		<nav aria-label="Breadcrumb">
			<ol>
				<li><a href="/">Home</a></li>
				<li><a href="/service-areas">Service Areas</a></li>
				<li><span aria-current="page">Plumber in Felton</span></li>
			</ol>
		</nav>
		<h2>Frequently asked questions</h2>
		<h2>Sources</h2>
	`
	assert.deepEqual(
		extractBreadcrumbLabels(html).map((crumb) => crumb.name),
		["Home", "Service Areas", "Plumber in Felton"],
	)
	assert.equal(markdownAlternateHref(html), "/felton.md")
	assert.deepEqual(visibleFaqHeadings(html), ["Frequently asked questions"])
})

test("Suspense loading fallbacks match the PPR archive placeholder and ignore glossary copy", () => {
	const productionArchive = `
		<main>
			<!--$?--><template id="B:0"></template><section class="container-shell section-y">Loading…</section><!--/$-->
			<div hidden id="S:0"><section id="archive-filters">cards</section></div>
			<script>$RC("B:0","S:0")</script>
		</main>
	`
	assert.equal(hasSuspenseLoadingFallback(productionArchive), true)
	assert.deepEqual(suspenseLoadingFallbacks(productionArchive), ["Loading…"])

	const loadingServices = `
		<!--$?--><template id="B:0"></template><section>Loading services…</section><!--/$-->
	`
	assert.equal(hasSuspenseLoadingFallback(loadingServices), true)
	assert.deepEqual(suspenseLoadingFallbacks(loadingServices), [
		"Loading services…",
	])

	const loadingGuides = `
		<!--$?--><template id="B:0"></template><section class="container-shell section-y">Loading guides…</section><!--/$-->
	`
	assert.equal(hasSuspenseLoadingFallback(loadingGuides), true)
	assert.deepEqual(suspenseLoadingFallbacks(loadingGuides), ["Loading guides…"])

	const staticArchive = `
		<main>
			<section class="container-shell section-y">
				<div id="archive-filters"><h2>All services</h2></div>
				<div class="card-rail"><a href="/service-offerings/drain-cleaning">Drain Cleaning</a></div>
			</section>
			<p>Soil Loading Rate is a septic design term.</p>
		</main>
	`
	assert.equal(hasSuspenseLoadingFallback(staticArchive), false)
	assert.deepEqual(suspenseLoadingFallbacks(staticArchive), [])

	const contactFallback = `
		<!--$?--><template id="B:0"></template><section>Call for a free quote</section><!--/$-->
	`
	assert.equal(hasSuspenseLoadingFallback(contactFallback), false)
})
