import { createFileRoute } from "@tanstack/react-router"

import { llmsFullSectionResponse } from "@/lib/llms-full-body"

export const Route = createFileRoute("/llms-full-towns.txt")({
	server: {
		handlers: {
			GET: () => llmsFullSectionResponse("towns"),
		},
	},
})
