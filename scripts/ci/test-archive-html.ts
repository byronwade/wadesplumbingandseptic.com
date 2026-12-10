import assert from "node:assert/strict"

import { hasSuspenseLoadingFallback } from "./html-crawl"

// Run against a local production build: npm run build, npm start -- --port 38729,
// then npm run ci:archive-html -- http://127.0.0.1:38729.

async function main() {
	const base = new URL(process.argv[2] ?? "http://127.0.0.1:38729")
	assert.ok(
		["localhost", "127.0.0.1", "[::1]"].includes(base.hostname),
		"Archive HTML checks must use a local preview",
	)

	async function request(path: string, userAgent: string) {
		const response = await fetch(new URL(path, base), {
			headers: { "User-Agent": userAgent },
			redirect: "manual",
			signal: AbortSignal.timeout(15_000),
		})
		return { status: response.status, html: await response.text() }
	}

	const sitemap = await request("/sitemap.xml", "Mozilla/5.0")
	assert.equal(sitemap.status, 200, "Sitemap must load")
	const sitemapPaths = [...sitemap.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
		(match) => new URL(match[1] ?? "").pathname,
	)
	const archiveRoutes = sitemapPaths.filter((path) =>
		/^\/(?:services|expert-tips|category\/[^/]+|service-category\/[^/]+)$/.test(
			path,
		),
	)
	assert.ok(
		archiveRoutes.length >= 4,
		"Sitemap must include all archive route families",
	)

	const htmlSitemapPaths = [
		...new Set(
			sitemapPaths.filter(
				(path) =>
					!/\.(?:xml|txt|md|json|pdf|webp|avif|png|jpe?g|svg|ico)$/i.test(path),
			),
		),
	]

	const cases = [
		...new Set(archiveRoutes),
		"/services/popular",
		"/services/trending",
		"/expert-tips/popular",
		"/expert-tips/trending",
		"/expert-tips/popular?page=2",
		"/expert-tips/trending?category=plumbing-tips",
		"/services?page=2",
		"/services?category=septic",
		"/expert-tips?sort=newest",
	]
	const agents = ["Mozilla/5.0", "GPTBot", "Googlebot", "Twitterbot"]
	const failures: Array<{ path: string; agent: string; error: string }> = []
	let passed = 0

	for (const path of cases) {
		for (const agent of agents) {
			try {
				const { status, html } = await request(path, agent)
				assert.equal(status, 200, "HTTP status")
				// Inspect markup only; strings inside script payloads are not HTML tags.
				const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
				for (const tag of ["html", "body"]) {
					assert.equal(
						[...markup.matchAll(new RegExp(`</${tag}\\s*>`, "gi"))].length,
						1,
						`Exactly one closing ${tag} tag`,
					)
				}
				assert.match(markup, /id="archive-filters"/, "Server-rendered controls")
				assert.match(
					markup,
					/class="[^"]*\bcard-rail\b/,
					"Server-rendered cards",
				)
				const pathname = path.split("?")[0] ?? path
				if (
					pathname === "/expert-tips" ||
					pathname === "/expert-tips/popular" ||
					pathname === "/expert-tips/trending" ||
					pathname.startsWith("/category/")
				) {
					assert.match(
						markup,
						/aria-label="Every guide"/,
						"Server-rendered Every guide catalog",
					)
				}
				assert.match(
					html,
					/self\.__next_f/,
					"Hydration payload must be present",
				)
				assert.equal(
					hasSuspenseLoadingFallback(html),
					false,
					"No Loading… Suspense fallback",
				)
				passed++
			} catch (error) {
				failures.push({
					path,
					agent,
					error: error instanceof Error ? error.message : String(error),
				})
			}
		}
	}

	for (const path of htmlSitemapPaths) {
		try {
			const { status, html } = await request(path, "Mozilla/5.0")
			assert.equal(status, 200, "HTTP status")
			assert.equal(
				hasSuspenseLoadingFallback(html),
				false,
				"No Loading… Suspense fallback",
			)
			passed++
		} catch (error) {
			failures.push({
				path,
				agent: "Mozilla/5.0",
				error: error instanceof Error ? error.message : String(error),
			})
		}
	}

	console.log(
		JSON.stringify(
			{
				routes: cases.length,
				sitemapHtml: htmlSitemapPaths.length,
				passed,
				failed: failures.length,
				failures,
			},
			null,
			2,
		),
	)
	if (failures.length) process.exitCode = 1
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
