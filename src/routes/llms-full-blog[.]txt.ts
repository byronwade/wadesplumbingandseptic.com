import { createFileRoute } from "@tanstack/react-router"

import { llmsFullSectionResponse } from "@/lib/llms-full-body"

export const Route = createFileRoute("/llms-full-blog.txt")({
	server: {
		handlers: {
			GET: () => llmsFullSectionResponse("blog"),
		},
	},
})
