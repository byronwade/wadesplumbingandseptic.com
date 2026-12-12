import { llmsFullSectionResponse } from "@/lib/llms-full-body"

export async function GET() {
	return llmsFullSectionResponse("services")
}
