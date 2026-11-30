import { NextResponse } from "next/server"

import { markdownForPathname } from "@/lib/markdown-page"

export async function GET(
	request: Request,
	context: { params: Promise<{ path?: string[] }> },
) {
	const url = new URL(request.url)
	const fromQuery = url.searchParams.get("path")
	const { path = [] } = await context.params
	const pathname = fromQuery || (path.length === 0 ? "/" : `/${path.join("/")}`)
	const page = await markdownForPathname(pathname)
	if (!page) {
		return new NextResponse("Not found", { status: 404 })
	}

	return new NextResponse(page.body, {
		headers: {
			"Content-Type": "text/markdown; charset=utf-8",
			"Cache-Control": "public, max-age=3600, s-maxage=86400",
			"X-Robots-Tag": "noindex, follow",
		},
	})
}
