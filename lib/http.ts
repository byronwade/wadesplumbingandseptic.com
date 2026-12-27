import { CONTENT_SECURITY_POLICY } from "@/lib/security-headers"

export const HTML_CACHE_CONTROL =
	"public, max-age=0, must-revalidate, s-maxage=3600, stale-while-revalidate=86400"

export const TEXT_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400"

export const JSON_CACHE_CONTROL =
	"public, s-maxage=3600, stale-while-revalidate=86400"

const SECURITY_HEADERS: Array<[string, string]> = [
	["X-Content-Type-Options", "nosniff"],
	["Referrer-Policy", "strict-origin-when-cross-origin"],
	["Permissions-Policy", "camera=(), microphone=(), geolocation=()"],
	["Content-Security-Policy", CONTENT_SECURITY_POLICY],
	["Link", '</llms.txt>; rel="describedby"'],
]

const IMMUTABLE_PREFIXES = ["/assets/", "/images/", "/fonts/", "/maplibre-gl/"]

const IMMUTABLE_PATHS = new Set(["/icon.svg", "/icons.svg"])

export function isHashedAssetPath(pathname: string) {
	if (IMMUTABLE_PATHS.has(pathname)) return true
	return IMMUTABLE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

export function applySecurityHeaders(response: Response) {
	const headers = new Headers(response.headers)
	for (const [key, value] of SECURITY_HEADERS) {
		if (!headers.has(key)) headers.set(key, value)
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	})
}

export function applyDefaultCacheControl(response: Response, pathname: string) {
	if (response.headers.has("Cache-Control")) return response
	if (isHashedAssetPath(pathname)) return response
	const headers = new Headers(response.headers)
	if (
		pathname === "/llms.txt" ||
		pathname.startsWith("/llms-full") ||
		pathname.endsWith(".md")
	) {
		headers.set("Cache-Control", TEXT_CACHE_CONTROL)
	} else if (
		pathname === "/sitemap.xml" ||
		pathname === "/robots.txt" ||
		pathname === "/manifest.webmanifest" ||
		pathname === "/contact.vcf"
	) {
		headers.set(
			"Cache-Control",
			"public, max-age=86400, stale-while-revalidate=604800",
		)
	} else {
		headers.set("Cache-Control", HTML_CACHE_CONTROL)
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	})
}

export function firstSearchValue(
	value: string | string[] | undefined,
): string | undefined {
	if (Array.isArray(value)) return value[0]
	return value
}

export function asSearchString(value: unknown): string | undefined {
	if (typeof value === "string" && value.length > 0) return value
	if (typeof value === "number" && Number.isFinite(value)) return String(value)
	if (Array.isArray(value)) return asSearchString(value[0])
	return undefined
}
