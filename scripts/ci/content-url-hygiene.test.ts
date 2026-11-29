import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

import { siteRedirects } from "../../config/redirects"
import {
	apexSiteUrlIssues,
	bannedCitationUrlIssues,
	emptyMarkdownAltIssues,
	extractMarkdownHttpLinks,
	walkContentMarkdown,
} from "./citation-links"

const onSiteRedirectSources = new Set(
	siteRedirects
		.filter(
			({ source, destination, has, missing }) =>
				!source.includes(":") &&
				!has?.length &&
				!missing?.length &&
				typeof destination === "string" &&
				destination.startsWith("/"),
		)
		.map(({ source }) => source),
)

test("content markdown does not use apex hosts, empty alts, or dead citations", () => {
	const issues: string[] = []
	for (const file of walkContentMarkdown()) {
		const source = fs.readFileSync(file, "utf8")
		issues.push(
			...apexSiteUrlIssues(source).map((issue) => `${file}: ${issue}`),
		)
		issues.push(
			...emptyMarkdownAltIssues(source).map((issue) => `${file}: ${issue}`),
		)
		for (const link of extractMarkdownHttpLinks(source)) {
			for (const issue of bannedCitationUrlIssues(link.href))
				issues.push(`${file}: ${issue} (${link.href})`)
		}
		for (const [, href] of source.matchAll(/\]\((\/(?!\/)[^)\s#?]*)/g)) {
			if (href && onSiteRedirectSources.has(href))
				issues.push(`${file}: ${href} is a redirect source`)
		}
	}
	assert.deepEqual(issues, [], issues.join("\n"))
})
