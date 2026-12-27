import { markdownForPathname } from "@/lib/markdown-page"
import {
	apexToWwwRedirect,
	matchSiteRedirect,
	redirectLocationUrl,
} from "@/lib/redirects-runtime"

function markdownPathname(pathname: string) {
	if (pathname === "/index.md") return "/"
	if (pathname.endsWith(".md")) return pathname.slice(0, -3) || "/"
	return null
}

/** Redirects and `.md` twins that must run in both Vite preview and the Worker. */
const GSC_VERIFICATION_PATH = "/google9923d8f225157eab.html"
const GSC_VERIFICATION_BODY =
	"google-site-verification: google9923d8f225157eab.html\n"

export async function handleSpecialRequest(
	request: Request,
): Promise<Response | null> {
	const url = new URL(request.url)

	if (url.pathname === GSC_VERIFICATION_PATH) {
		return new Response(GSC_VERIFICATION_BODY, {
			headers: {
				"Content-Type": "text/html; charset=utf-8",
				"Cache-Control": "public, max-age=86400",
			},
		})
	}

	const apex = apexToWwwRedirect(url)
	if (apex) {
		return new Response(null, {
			status: 308,
			headers: { Location: apex },
		})
	}

	const redirected = matchSiteRedirect(url.pathname, url.hostname)
	if (redirected) {
		return new Response(null, {
			status: redirected.status,
			headers: {
				Location: redirectLocationUrl(url, redirected.location),
			},
		})
	}

	const mdPath = markdownPathname(url.pathname)
	if (!mdPath) return null
	if (url.pathname.includes("..") || url.pathname.includes("\\")) {
		return new Response("Not found", { status: 404 })
	}
	const page = await markdownForPathname(mdPath)
	if (!page) return new Response("Not found", { status: 404 })
	return new Response(page.body, {
		headers: {
			"Content-Type": "text/markdown; charset=utf-8",
			"Cache-Control": "public, max-age=3600, s-maxage=86400",
			"X-Robots-Tag": "noindex, follow",
		},
	})
}
