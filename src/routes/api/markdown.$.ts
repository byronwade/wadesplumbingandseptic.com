import { createFileRoute } from "@tanstack/react-router"

import { markdownForPathname } from "@/lib/markdown-page"

export const Route = createFileRoute("/api/markdown/$")({
	server: {
		handlers: {
			GET: async ({ request, params }) => {
				const url = new URL(request.url)
				const fromQuery = url.searchParams.get("path")
				const splat = params._splat ?? ""
				const pathname = fromQuery || (splat ? `/${splat}` : "/")
				const page = await markdownForPathname(pathname)
				if (!page) {
					return new Response("Not found", { status: 404 })
				}
				return new Response(page.body, {
					headers: {
						"Content-Type": "text/markdown; charset=utf-8",
						"Cache-Control": "public, max-age=3600, s-maxage=86400",
						"X-Robots-Tag": "noindex, follow",
					},
				})
			},
		},
	},
})
