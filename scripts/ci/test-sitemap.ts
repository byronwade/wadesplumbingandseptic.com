import assert from "node:assert/strict"
import Module from "node:module"

/*
 * lib/content and lib/sitemap are Next server modules. Stub the runtime-only
 * imports so the inventory builder can run under plain tsx in CI.
 */
const load = (
	Module as typeof Module & {
		_load: (
			request: string,
			parent: NodeModule | null,
			isMain: boolean,
		) => unknown
	}
)._load

;(
	Module as typeof Module & {
		_load: (
			request: string,
			parent: NodeModule | null,
			isMain: boolean,
		) => unknown
	}
)._load = function patchedLoad(request, parent, isMain) {
	if (request === "server-only") return {}
	// Metadata tests exercise the real route without loading its UI dependency tree.
	if (request === "@/components/article-archive") {
		return { ArticleArchive() {} }
	}
	if (request === "next/cache") {
		return {
			cacheLife() {},
			cacheTag() {},
		}
	}
	return load(request, parent, isMain)
}

async function main() {
	const { getCollection, taxonomySlug } = await import("../../lib/content")
	const { SITEMAP_EXCLUDED_PATHS, buildSitemapEntries, dateOnlyLastmod } =
		await import("../../lib/sitemap")
	const { siteConfig } = await import("../../lib/site")

	function pathFromUrl(url: string) {
		const base = siteConfig.url
		assert.ok(
			url.startsWith(base),
			`Expected sitemap URL on site origin: ${url}`,
		)
		const path = url.slice(base.length)
		return path === "" ? "/" : path
	}

	const entries = await buildSitemapEntries()
	const paths = entries.map((entry) => pathFromUrl(entry.url))
	const pathSet = new Set(paths)

	assert.ok(
		entries.length > 50,
		"Sitemap should include the core site inventory",
	)
	assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length)

	assert.ok(pathSet.has("/"), "Home must be present")
	assert.ok(pathSet.has("/services"), "Services hub must be present")
	assert.ok(pathSet.has("/service-areas"), "Service areas hub must be present")
	assert.ok(pathSet.has("/expert-tips"), "Expert tips hub must be present")
	assert.ok(
		pathSet.has("/leaks-and-logic"),
		"Leaks & Logic hub must be present",
	)
	assert.ok(pathSet.has("/compare"), "Compare hub must be present")
	assert.ok(pathSet.has("/contact"), "Contact must be present")
	assert.ok(pathSet.has("/facts"), "Company facts must be present")
	assert.ok(pathSet.has("/glossary"), "Glossary hub must be present")
	const { llmsIndexFilePaths } = await import("../../lib/llms")
	for (const pathname of llmsIndexFilePaths()) {
		assert.ok(
			!pathSet.has(pathname),
			`${pathname} must stay out of the sitemap`,
		)
	}
	const { RANKED_ARCHIVE_PATHNAMES, rankedArchiveMetadata } =
		await import("../../lib/seo")
	for (const pathname of RANKED_ARCHIVE_PATHNAMES) {
		assert.ok(
			!pathSet.has(pathname),
			`Ranked archive should stay out of the sitemap: ${pathname}`,
		)
		assert.deepEqual(
			rankedArchiveMetadata({
				title: "Ranked archive",
				description: "Unique-view ranking for browsing.",
				pathname,
				image: "/images/team/byron-working.webp",
			}).robots,
			{ index: false, follow: true },
			`${pathname} should be noindex with followable links`,
		)
	}

	const home = entries.find((entry) => pathFromUrl(entry.url) === "/")
	assert.equal(home?.priority, 1)
	assert.equal(home?.changeFrequency, "weekly")

	const serviceAreas = entries.find(
		(entry) => pathFromUrl(entry.url) === "/service-areas",
	)
	assert.ok((serviceAreas?.priority ?? 0) >= 0.9)

	assert.ok(
		SITEMAP_EXCLUDED_PATHS.has("/google9923d8f225157eab.html"),
		"GSC HTML verification file must stay out of the sitemap",
	)
	for (const excluded of SITEMAP_EXCLUDED_PATHS) {
		assert.ok(
			!pathSet.has(excluded),
			`Excluded path leaked into sitemap: ${excluded}`,
		)
	}

	const noindexPages = (await getCollection("pages")).filter(
		(page) => page.noindex,
	)
	for (const page of noindexPages) {
		assert.ok(
			!pathSet.has(`/${page.slug}`),
			`noindex page should be omitted: /${page.slug}`,
		)
	}

	for (const path of paths) {
		assert.ok(
			!path.startsWith("/services/"),
			`Use canonical service URLs, not ${path}`,
		)
		assert.ok(!path.startsWith("/api/"), `API routes must not appear: ${path}`)
		assert.ok(
			!path.startsWith("/tag/"),
			`Noindex tag archives must not appear: ${path}`,
		)
	}

	const services = (await getCollection("services")).filter(
		(service) => !service.noindex,
	)
	for (const service of services) {
		const path = `/service-offerings/${service.slug}`
		assert.ok(pathSet.has(path), `Missing service URL: ${path}`)
		if (service.image) {
			const entry = entries.find((item) => pathFromUrl(item.url) === path)
			assert.ok(
				entry?.images?.some((image) => image.includes(service.image!)),
				`Service sitemap entry should advertise its image: ${path}`,
			)
		}
	}

	const { RECENT_GUIDE_COUNT, selectRecentGuides } =
		await import("../../lib/llms")
	const posts = (await getCollection("posts")).filter((post) => !post.noindex)
	const recentGuides = selectRecentGuides(posts)
	assert.equal(recentGuides.length, RECENT_GUIDE_COUNT)
	for (const post of recentGuides) {
		assert.ok(
			pathSet.has(`/${post.slug}`),
			`Recent guide missing from sitemap: /${post.slug}`,
		)
	}
	const tagCounts = new Map<string, number>()
	for (const post of posts) {
		assert.ok(pathSet.has(`/${post.slug}`), `Missing tip URL: /${post.slug}`)
		for (const tag of post.tags ?? []) {
			const slug = taxonomySlug(tag)
			tagCounts.set(slug, (tagCounts.get(slug) ?? 0) + 1)
		}
	}

	assert.ok(tagCounts.size > 0, "Content should exercise tag archive exclusion")
	assert.ok(
		[...tagCounts.values()].some((count) => count > 1),
		"Content should exercise popular tag archive exclusion",
	)
	for (const slug of tagCounts.keys()) {
		const path = `/tag/${slug}`
		assert.ok(!pathSet.has(path), `Noindex tag should be omitted: ${path}`)
	}

	const { generateMetadata } = await import("../../app/(site)/tag/[slug]/page")
	for (const slug of tagCounts.keys()) {
		const metadata = await generateMetadata({
			params: Promise.resolve({ slug }),
		})
		assert.deepEqual(
			metadata.robots,
			{ index: false, follow: true },
			`Tag archive should be noindex with followable links: /tag/${slug}`,
		)
		assert.equal(metadata.alternates?.canonical, `/tag/${slug}`)
	}
	assert.deepEqual(
		await generateMetadata({
			params: Promise.resolve({ slug: "not-a-real-tag-for-seo-check" }),
		}),
		{},
		"Missing tags must not get metadata for a real archive",
	)

	assert.ok(
		entries.every(
			(entry) => (entry.priority ?? 0) >= 0 && (entry.priority ?? 0) <= 1,
		),
		"Priorities must stay within 0..1",
	)

	const missingLastmod = entries
		.filter((entry) => !entry.lastModified)
		.map((entry) => pathFromUrl(entry.url))
	assert.deepEqual(
		missingLastmod,
		[],
		"Indexable sitemap URLs need a lastmod date",
	)

	const { freshPagePathnames } = await import("./fresh-pages")
	const lastmodByPath = new Map(
		entries.map((entry) => [
			pathFromUrl(entry.url),
			dateOnlyLastmod(entry.lastModified),
		]),
	)
	const contentLastmod = new Map<string, string | undefined>()
	for (const post of await getCollection("posts")) {
		contentLastmod.set(
			`/${post.slug}`,
			dateOnlyLastmod(post.updated ?? post.date),
		)
	}
	for (const service of await getCollection("services")) {
		contentLastmod.set(
			`/service-offerings/${service.slug}`,
			dateOnlyLastmod(service.updated ?? service.date),
		)
	}
	for (const page of await getCollection("pages")) {
		contentLastmod.set(
			`/${page.slug}`,
			dateOnlyLastmod(page.updated ?? page.date),
		)
	}
	for (const pathname of freshPagePathnames) {
		assert.ok(
			pathSet.has(pathname),
			`fresh page missing from sitemap: ${pathname}`,
		)
		const lastmod = lastmodByPath.get(pathname)
		assert.ok(lastmod, `${pathname} sitemap lastmod missing`)
		const expected = contentLastmod.get(pathname)
		if (expected)
			assert.equal(
				lastmod,
				expected,
				`${pathname} sitemap lastmod ${lastmod} != ${expected}`,
			)
	}

	const clockLastmod = entries.filter((entry) => {
		const value =
			entry.lastModified instanceof Date
				? entry.lastModified.toISOString()
				: String(entry.lastModified)
		return /T\d{2}:\d{2}/.test(value)
	})
	assert.deepEqual(
		clockLastmod.map(
			(entry) => `${pathFromUrl(entry.url)} ${entry.lastModified}`,
		),
		[],
		"sitemap lastmod must be a calendar day, not a deploy timestamp",
	)

	const orderedPriorities = entries.map((entry) => entry.priority ?? 0)
	const sorted = [...orderedPriorities].sort((a, b) => b - a)
	assert.deepEqual(
		orderedPriorities,
		sorted,
		"Sitemap entries should be sorted by priority so chunk 0 is money pages",
	)

	const { GET } = await import("../../app/llms.txt/route")
	const { markdownPageUrl } = await import("../../lib/llms")
	const { serviceAreaLocations } = await import("../../lib/service-areas")
	const { cityServicePages, cityServicePath, getCityLocation } =
		await import("../../lib/city-service-pages")
	for (const page of cityServicePages) {
		const path = cityServicePath(page.citySlug, page.serviceSlug)
		const entry = entries.find((item) => pathFromUrl(item.url) === path)
		assert.ok(
			dateOnlyLastmod(entry?.lastModified),
			`city-service lastmod missing: ${path}`,
		)
		assert.doesNotMatch(
			String(entry?.lastModified ?? ""),
			/T\d{2}:\d{2}/,
			`city-service lastmod is a clock time: ${path}`,
		)
	}
	const directoryResponse = await GET()
	assert.equal(
		directoryResponse.headers.get("Content-Type"),
		"text/plain; charset=utf-8",
	)
	const directory = await directoryResponse.text()
	const directoryUrls = [...directory.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(
		(match) => match[1],
	)
	for (const location of serviceAreaLocations) {
		const url = markdownPageUrl(location.href)
		assert.equal(directoryUrls.filter((entry) => entry === url).length, 1, url)
		assert.ok(
			pathSet.has(location.href),
			`Community missing from sitemap: ${location.href}`,
		)
	}
	for (const page of cityServicePages) {
		const location = getCityLocation(page.citySlug)
		assert.ok(location, `Unknown community: ${page.citySlug}`)
		const path = cityServicePath(page.citySlug, page.serviceSlug)
		const url = markdownPageUrl(path)
		assert.equal(directoryUrls.filter((entry) => entry === url).length, 1, url)
		assert.ok(pathSet.has(path), `Local guide missing from sitemap: ${path}`)
		assert.ok(
			directory.includes(
				`[${page.serviceTitle} in ${location.name}, CA](${url})`,
			),
		)
	}
	console.log(
		`AI directory checks passed (${serviceAreaLocations.length} communities, ${cityServicePages.length} local guides)`,
	)

	console.log(
		`Sitemap quality checks passed ✓ (${entries.length} URLs, ${
			entries.filter((entry) => entry.images?.length).length
		} with images, ${tagCounts.size} noindex tag archives checked)`,
	)
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
