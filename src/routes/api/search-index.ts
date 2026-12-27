import { createFileRoute } from "@tanstack/react-router"

import { JSON_CACHE_CONTROL } from "@/lib/http"
import { getSearchIndex } from "@/lib/search-index"

export const Route = createFileRoute("/api/search-index")({
	server: {
		handlers: {
			GET: async () => {
				const index = await getSearchIndex()
				return Response.json(index, {
					headers: {
						"Cache-Control": JSON_CACHE_CONTROL,
					},
				})
			},
		},
	},
})
