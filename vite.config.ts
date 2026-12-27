import { existsSync, readFileSync } from "node:fs"
import { cloudflare } from "@cloudflare/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

import { isPrerenderRedirectPath } from "./lib/redirects-runtime"

/**
 * Markdown and the Blob/fs page-view store belong on the server. Keep them
 * off the hydrating client bundle (the content index is ~1.9 MiB of bodies).
 * Route loaders read that data through createServerFn in lib/site-data.functions.ts.
 */
function stubServerOnlyOnClient(): Plugin {
	return {
		name: "stub-server-only-on-client",
		enforce: "pre",
		resolveId(source) {
			if (this.environment?.name !== "client") return
			if (
				source.includes("content-index.json") ||
				source === "@/lib/content" ||
				source.endsWith("/lib/content") ||
				source.endsWith("/lib/content.ts")
			) {
				return "\0stub-content-index"
			}
			if (
				source.includes("page-views/store") ||
				source.endsWith("/lib/page-views/store") ||
				source.endsWith("/lib/page-views/store.ts")
			) {
				return "\0stub-page-view-store"
			}
		},
		load(id) {
			if (id === "\0stub-content-index") {
				return `
export async function getCollection() { return [] }
export async function getDocument() { return undefined }
export async function getPageOrPost() { return undefined }
export async function resolvePageOrPost() { return undefined }
export function taxonomySlug(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}
export async function getAllRoutes() {
  return { pages: [], services: [], posts: [] }
}
`
			}
			if (id === "\0stub-page-view-store") {
				return `
const empty = { version: 1, updatedAt: null, pages: {} }
export async function readPageViewStore() { return empty }
export async function writePageViewStore() {}
export async function incrementPageView() {
  return { unique: 0, views: 0, daily: {} }
}
`
			}
		},
	}
}

function sitemapPrerenderPages() {
	const file = "lib/generated/prerender-paths.json"
	if (!existsSync(file)) return []
	const paths = JSON.parse(readFileSync(file, "utf8")) as string[]
	return paths.map((path) => ({ path }))
}

export default defineConfig({
	server: {
		port: 3000,
	},
	resolve: {
		tsconfigPaths: true,
	},
	build: {
		target: "es2022",
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{
							name: "react-vendor",
							test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
						},
						{
							name: "tanstack-vendor",
							test: /node_modules[\\/]@tanstack[\\/]/,
						},
					],
				},
			},
		},
	},
	plugins: [
		tailwindcss(),
		stubServerOnlyOnClient(),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tanstackStart({
			srcDirectory: "src",
			pages: sitemapPrerenderPages(),
			prerender: {
				enabled: true,
				crawlLinks: true,
				autoStaticPathsDiscovery: true,
				concurrency: 8,
				filter: ({ path }) => {
					const pathname = path.split(/[?#]/)[0] ?? path
					if (pathname.startsWith("/api/")) return false
					if (pathname.endsWith(".md")) return false
					if (isPrerenderRedirectPath(pathname)) return false
					return true
				},
			},
		}),
		viteReact(),
	],
})
