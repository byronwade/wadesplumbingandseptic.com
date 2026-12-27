import { siteRedirects } from "../config/redirects"
import { siteConfig } from "./site"

export type CompiledRedirect = {
	source: string
	destination: string
	status: number
	hosts?: string[]
	pattern: RegExp
	keys: string[]
}

function statusFor(rule: { permanent?: boolean; statusCode?: number }) {
	if (rule.statusCode) return rule.statusCode
	return rule.permanent ? 308 : 307
}

/**
 * Compile a Next.js-style redirect `source` (`/:slug`, `/:path*`,
 * `/:slug((regex))`) into a RegExp with named captures.
 */
export function compileRedirectSource(source: string) {
	const keys: string[] = []
	let pattern = "^"
	let i = 0
	while (i < source.length) {
		if (source[i] === ":") {
			i += 1
			let name = ""
			while (i < source.length && /[A-Za-z0-9_]/.test(source[i]!)) {
				name += source[i]
				i += 1
			}
			keys.push(name)
			if (source[i] === "(") {
				i += 1
				let depth = 1
				let inner = ""
				while (i < source.length && depth > 0) {
					const ch = source[i]!
					if (ch === "(") depth += 1
					else if (ch === ")") depth -= 1
					if (depth > 0) inner += ch
					i += 1
				}
				pattern += `(${inner})`
			} else if (source[i] === "*") {
				i += 1
				pattern += "(.*)"
			} else {
				pattern += "([^/]+)"
			}
			continue
		}
		const ch = source[i]!
		if (/[\\^$+?.()|[\]{}]/.test(ch)) pattern += `\\${ch}`
		else pattern += ch
		i += 1
	}
	pattern += "$"
	return { pattern: new RegExp(pattern), keys }
}

function expandDestination(
	destination: string,
	values: Record<string, string>,
) {
	return destination.replace(/:([A-Za-z0-9_]+)\*?/g, (_, key: string) => {
		return values[key] ?? ""
	})
}

export const compiledRedirects: CompiledRedirect[] = siteRedirects.map(
	(rule) => {
		const { pattern, keys } = compileRedirectSource(rule.source)
		const hosts = rule.has
			?.filter((item) => item.type === "host")
			.map((item) => item.value)
		return {
			source: rule.source,
			destination: rule.destination,
			status: statusFor(rule),
			hosts: hosts?.length ? hosts : undefined,
			pattern,
			keys,
		}
	},
)

export function matchSiteRedirect(
	pathname: string,
	hostname: string,
): { location: string; status: number } | null {
	for (const rule of compiledRedirects) {
		if (rule.hosts && !rule.hosts.includes(hostname)) continue
		const match = rule.pattern.exec(pathname)
		if (!match) continue
		const values: Record<string, string> = {}
		rule.keys.forEach((key, index) => {
			values[key] = match[index + 1] ?? ""
		})
		const location = expandDestination(rule.destination, values)
		return { location, status: rule.status }
	}
	return null
}

export function redirectLocationUrl(requestUrl: URL, location: string): string {
	const next =
		location.startsWith("http://") || location.startsWith("https://")
			? new URL(location)
			: new URL(location, `${requestUrl.protocol}//${requestUrl.host}`)
	if (requestUrl.search && !next.search) next.search = requestUrl.search
	return next.toString()
}

const CANONICAL_HOST = new URL(siteConfig.url).host

export function isPrerenderRedirectPath(path: string) {
	const pathname = path.split(/[?#]/)[0] ?? path
	return Boolean(
		matchSiteRedirect(pathname, "www.wadesplumbingandseptic.com") ||
		matchSiteRedirect(pathname, "localhost"),
	)
}

export function apexToWwwRedirect(requestUrl: URL): string | null {
	if (requestUrl.hostname === "wadesplumbingandseptic.com") {
		const next = new URL(requestUrl.toString())
		next.hostname = CANONICAL_HOST
		return next.toString()
	}
	return null
}
