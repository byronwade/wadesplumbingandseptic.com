import { createFileRoute } from "@tanstack/react-router"

import { llmsFullSectionResponse } from "@/lib/llms-full-body"

export const Route = createFileRoute("/llms-full-glossary.txt")({
	server: {
		handlers: {
			GET: () => llmsFullSectionResponse("glossary"),
		},
	},
})
