import { createFileRoute } from "@tanstack/react-router"

import { llmsTxtResponse } from "@/lib/llms-txt-body"

export const Route = createFileRoute("/llms.txt")({
	server: {
		handlers: {
			GET: () => llmsTxtResponse(),
		},
	},
})
