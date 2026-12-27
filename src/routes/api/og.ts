import { createFileRoute } from "@tanstack/react-router"

import { renderOgImage } from "@/lib/og-image"

const OG_CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800"

export const Route = createFileRoute("/api/og")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				const url = new URL(request.url)
				const title =
					url.searchParams.get("title")?.trim() || "Wade's Plumbing & Septic"
				const eyebrow = url.searchParams.get("eyebrow")?.trim() || undefined
				const image = url.searchParams.get("image")

				const imageResponse = await renderOgImage({
					title,
					eyebrow,
					image,
					origin: url.origin,
				})

				const contentType =
					imageResponse.headers.get("Content-Type") ?? "image/png"

				return new Response(imageResponse.body, {
					status: imageResponse.status,
					headers: {
						"Content-Type": contentType,
						"Cache-Control": OG_CACHE_CONTROL,
					},
				})
			},
		},
	},
})
