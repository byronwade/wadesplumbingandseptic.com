import { createFileRoute } from "@tanstack/react-router"

import { llmsFullHubResponse } from "@/lib/llms-full-body"

export const Route = createFileRoute("/llms-full.txt")({
	server: {
		handlers: {
			GET: () => llmsFullHubResponse(),
		},
	},
})
