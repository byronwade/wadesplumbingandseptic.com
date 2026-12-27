import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/manifest.webmanifest")({
	server: {
		handlers: {
			GET: () =>
				Response.json(
					{
						name: "Wade's Plumbing & Septic",
						short_name: "Wade's",
						description:
							"Plumbing and septic service in Santa Cruz County, selected Los Gatos and Saratoga foothill addresses, and selected Las Lomas addresses.",
						start_url: "/",
						display: "standalone",
						background_color: "#ffffff",
						theme_color: "#111111",
						icons: [
							{
								src: "/icon.svg",
								sizes: "any",
								type: "image/svg+xml",
							},
							{
								src: "/images/brand/wades-mark.webp",
								sizes: "956x1024",
								type: "image/webp",
							},
						],
					},
					{
						headers: {
							"Content-Type": "application/manifest+json; charset=utf-8",
							"Cache-Control":
								"public, max-age=86400, stale-while-revalidate=604800",
						},
					},
				),
		},
	},
})
