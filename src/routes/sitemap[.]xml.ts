import { createFileRoute } from "@tanstack/react-router"

import { buildSitemapEntries } from "@/lib/sitemap"
import { sitemapXml } from "@/lib/sitemap-xml"

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: async () => {
				const entries = await buildSitemapEntries()
				return new Response(sitemapXml(entries), {
					headers: {
						"Content-Type": "application/xml; charset=utf-8",
						"Cache-Control":
							"public, max-age=86400, stale-while-revalidate=604800",
					},
				})
			},
		},
	},
})
