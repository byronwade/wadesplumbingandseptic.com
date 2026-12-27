import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { loadCollectionFromDisk } from "../lib/content-from-disk"

const outDir = path.join(process.cwd(), "lib", "generated")
mkdirSync(outDir, { recursive: true })

const index = {
	pages: loadCollectionFromDisk("pages"),
	posts: loadCollectionFromDisk("posts"),
	services: loadCollectionFromDisk("services"),
}

writeFileSync(
	path.join(outDir, "content-index.json"),
	`${JSON.stringify(index)}\n`,
)

const ogDir = path.join(process.cwd(), "assets", "og")
const ogAssets = {
	archivo: readFileSync(path.join(ogDir, "Archivo-ExtraBold.woff")).toString(
		"base64",
	),
	manropeBold: readFileSync(path.join(ogDir, "Manrope-Bold.woff")).toString(
		"base64",
	),
	manropeMedium: readFileSync(path.join(ogDir, "Manrope-Medium.woff")).toString(
		"base64",
	),
	mark: readFileSync(path.join(ogDir, "wades-mark.png")).toString("base64"),
}
writeFileSync(
	path.join(outDir, "og-assets.json"),
	`${JSON.stringify(ogAssets)}\n`,
)

const serviceListings = index.services
	.filter((service) => !service.noindex)
	.map((service) => ({
		slug: service.slug,
		title: String(service.title ?? service.slug).trim(),
		description: String(service.description ?? "")
			.replace(/\s+/g, " ")
			.trim(),
	}))
writeFileSync(
	path.join(outDir, "service-listings.json"),
	`${JSON.stringify(serviceListings)}\n`,
)

const { buildSitemapEntries } = await import("../lib/sitemap")
const sitemapEntries = await buildSitemapEntries()
const prerenderPaths = [
	...new Set(
		sitemapEntries.map((entry) => {
			const pathname = new URL(entry.url).pathname
			return pathname.length > 1 && pathname.endsWith("/")
				? pathname.slice(0, -1)
				: pathname
		}),
	),
].sort()
writeFileSync(
	path.join(outDir, "prerender-paths.json"),
	`${JSON.stringify(prerenderPaths)}\n`,
)

console.log(
	`content-index: ${index.pages.length} pages, ${index.posts.length} posts, ${index.services.length} services; prerender ${prerenderPaths.length} HTML paths`,
)
