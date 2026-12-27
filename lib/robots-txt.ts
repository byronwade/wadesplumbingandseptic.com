import {
	crawlerDisallow,
	robotsRules,
	welcomedCrawlers,
	type RobotsRule,
} from "@/lib/robots"
import { siteConfig } from "@/lib/site"

export { crawlerDisallow, robotsRules, welcomedCrawlers }
export type { RobotsRule }

export type RobotsDocument = {
	rules: RobotsRule | RobotsRule[]
	sitemap?: string | string[]
	host?: string
}

export function robotsDocument(): RobotsDocument {
	return {
		rules: robotsRules(),
		sitemap: `${siteConfig.url}/sitemap.xml`,
		host: siteConfig.url,
	}
}

function linesFor(field: string, value: string | string[] | undefined) {
	if (!value) return []
	const values = Array.isArray(value) ? value : [value]
	return values.map((item) => `${field}: ${item}`)
}

export function robotsTxtBody() {
	const document = robotsDocument()
	const rules = Array.isArray(document.rules)
		? document.rules
		: [document.rules]
	const blocks = rules.map((rule) => {
		return [
			...linesFor("User-Agent", rule.userAgent),
			...linesFor("Allow", rule.allow),
			...linesFor("Disallow", rule.disallow),
		].join("\n")
	})
	const extras = [
		...linesFor("Sitemap", document.sitemap),
		...linesFor("Host", document.host),
	]
	return `${[...blocks, extras.join("\n")].filter(Boolean).join("\n\n")}\n`
}
