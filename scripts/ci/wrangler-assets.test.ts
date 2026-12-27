import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

function parseJsonc(source: string) {
	return JSON.parse(
		source
			.replace(/\/\*[\s\S]*?\*\//g, "")
			.replace(/^\s*\/\/.*$/gm, "")
			.replace(/,\s*([}\]])/g, "$1"),
	) as {
		assets?: {
			binding?: string
			html_handling?: string
			not_found_handling?: string
			run_worker_first?: boolean | string[]
		}
		d1_databases?: Array<{
			binding?: string
			database_name?: string
			database_id?: string
		}>
	}
}

test("Worker runs first for HTML, redirects, and query-string pages", () => {
	const config = parseJsonc(fs.readFileSync("wrangler.jsonc", "utf8"))
	const assets = config.assets
	const wrangler = fs.readFileSync("wrangler.jsonc", "utf8")
	assert.match(
		wrangler,
		/"main":\s*"src\/server\.ts"/,
		"Worker main must be the custom src/server.ts wrap",
	)
	assert.ok(assets, "wrangler.jsonc must declare assets")
	assert.equal(assets.binding, "ASSETS")
	assert.equal(assets.html_handling, "drop-trailing-slash")
	assert.equal(assets.not_found_handling, "none")

	const patterns = assets.run_worker_first
	assert.ok(Array.isArray(patterns), "run_worker_first must be a path list")
	assert.ok(
		patterns.includes("/*"),
		"HTML and host redirects must be Worker-first",
	)
	for (const exclude of [
		"!/assets/*",
		"!/images/*",
		"!/fonts/*",
		"!/geojson/*",
		"!/maplibre-gl/*",
		"!/icon.svg",
		"!/icons.svg",
	]) {
		assert.ok(
			patterns.includes(exclude),
			`hashed static files stay asset-first: ${exclude}`,
		)
	}
	assert.equal(
		patterns.some(
			(pattern) => pattern.startsWith("!/") && pattern.includes("google"),
		),
		false,
		"GSC HTML verification must stay Worker-first",
	)
})

test("ranked archive routes are siblings, not nested under the hub", () => {
	const tree = fs.readFileSync("src/routeTree.gen.ts", "utf8")
	assert.match(tree, /SiteServicesPopularRoute/)
	assert.match(tree, /SiteExpertTipsPopularRoute/)
	assert.doesNotMatch(tree, /interface SiteServicesRouteChildren/)
	assert.doesNotMatch(tree, /interface SiteExpertTipsRouteChildren/)
})

test("Worker binds Cloudflare D1 as DB", () => {
	const config = parseJsonc(fs.readFileSync("wrangler.jsonc", "utf8"))
	assert.deepEqual(config.d1_databases, [
		{
			binding: "DB",
			database_name: "wadesplumbingandseptic-com",
			database_id: "12c24f2c-ebd4-42e3-93b1-ca06e4fa9c64",
		},
	])
})

test("custom Worker entry wraps Start instead of importing the default server-entry", () => {
	const source = fs.readFileSync("src/server.ts", "utf8")
	assert.match(source, /createStartHandler/)
	assert.match(source, /applySecurityHeaders/)
	assert.match(source, /env\.ASSETS/)
	assert.doesNotMatch(source, /@tanstack\/react-start\/server-entry/)
})

test("Start request middleware applies Worker D1 bindings before loaders", () => {
	const source = fs.readFileSync("src/start.ts", "utf8")
	assert.match(source, /from "cloudflare:workers"/)
	assert.match(source, /applyWorkerBindings/)
	assert.match(source, /requestMiddleware/)
})
