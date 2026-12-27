import { createFileRoute } from "@tanstack/react-router"

import { robotsTxtBody } from "@/lib/robots-txt"

export const Route = createFileRoute("/robots.txt")({
	server: {
		handlers: {
			GET: () =>
				new Response(robotsTxtBody(), {
					headers: {
						"Content-Type": "text/plain; charset=utf-8",
						"Cache-Control":
							"public, max-age=86400, stale-while-revalidate=604800",
					},
				}),
		},
	},
})
