import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Serve `{path}.md` and `/index.md` from the markdown route without putting
 * `.md` in an App Router segment. GPTBot and other assistants follow robots.txt,
 * so this rewrite stays public; `/api/` remains disallowed.
 */
export function proxy(request: NextRequest) {
	const pathname = request.nextUrl.pathname
	if (!pathname.endsWith(".md")) return NextResponse.next()
	if (pathname.includes("..") || pathname.includes("\\")) {
		return new NextResponse("Not found", { status: 404 })
	}

	const htmlPath = pathname === "/index.md" ? "/" : pathname.slice(0, -3) || "/"
	const apiPath =
		htmlPath === "/" ? "/api/markdown" : `/api/markdown${htmlPath}`
	return NextResponse.rewrite(new URL(apiPath, request.url))
}

export const config = {
	matcher: [
		/*
		 * `{path}.md` is not a Next.js segment, so the matcher cannot be a
		 * `.md` glob. Run on public paths and rewrite only when the URL ends
		 * with `.md`. Static Next assets stay excluded. The Google Search
		 * Console HTML file must pass through untouched.
		 */
		"/((?!_next/static|_next/image|google9923d8f225157eab\\.html).*)",
	],
}
