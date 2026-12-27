import { siteRedirects } from "../../config/redirects"
import {
	compiledRedirects,
	matchSiteRedirect,
	redirectLocationUrl,
} from "../../lib/redirects-runtime"

export function probeUrl(url: string) {
	const parsed = new URL(url)
	const match = matchSiteRedirect(parsed.pathname, parsed.hostname)
	if (!match) return { status: 200, location: null as string | null }
	return {
		status: match.status,
		location: redirectLocationUrl(parsed, match.location),
	}
}

export function redirectSources() {
	return compiledRedirects
		.filter((rule) => !rule.hosts?.length)
		.map((rule) => ({
			source: rule.source,
			matches: (pathname: string) => rule.pattern.test(pathname),
		}))
}

export { siteRedirects }
