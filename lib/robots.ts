export type RobotsRule = {
	userAgent: string | string[]
	allow?: string | string[]
	disallow?: string | string[]
}

/**
 * Private or utility paths no crawler needs. `/assets/` stays crawlable: it
 * serves the CSS, JavaScript and fonts Google needs to render each page.
 */
export const crawlerDisallow = [
	"/api/",
	"/thank-you",
	"/contact-call-first",
	"/franchise",
]

/**
 * Search and AI assistant crawlers we explicitly welcome. A bot that matches
 * a named group ignores the `*` group, so each group repeats the same
 * disallow list.
 */
export const welcomedCrawlers = [
	"Googlebot",
	"Google-Extended",
	"Bingbot",
	"Applebot",
	"Applebot-Extended",
	"GPTBot",
	"OAI-SearchBot",
	"ChatGPT-User",
	"ClaudeBot",
	"Claude-SearchBot",
	"Claude-User",
	"PerplexityBot",
	"Perplexity-User",
	"DuckAssistBot",
	"CCBot",
]

export function robotsRules(): RobotsRule[] {
	return [
		{ userAgent: "*", allow: "/", disallow: [...crawlerDisallow] },
		{
			userAgent: [...welcomedCrawlers],
			allow: "/",
			disallow: [...crawlerDisallow],
		},
	]
}
