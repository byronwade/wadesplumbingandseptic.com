import { llmsFullHubResponse } from "@/lib/llms-full-body"

/** Hub for AI assistants: facts plus links to section files. */
export async function GET() {
	return llmsFullHubResponse()
}
