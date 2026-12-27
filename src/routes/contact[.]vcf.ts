import { createFileRoute } from "@tanstack/react-router"

import { buildBusinessVCard } from "@/lib/vcard"

export const Route = createFileRoute("/contact.vcf")({
	server: {
		handlers: {
			GET: () =>
				new Response(buildBusinessVCard(), {
					headers: {
						"Content-Type": "text/vcard; charset=utf-8",
						"Content-Disposition":
							'inline; filename="Wades-Plumbing-and-Septic.vcf"',
						"Cache-Control":
							"public, max-age=86400, stale-while-revalidate=604800",
					},
				}),
		},
	},
})
