import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import test from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProblemFinder } from "../../components/problem-finder"
import { getCityServicePage } from "../../lib/city-service-pages"
import {
	finderProblems,
	finderSpokes,
	finderTowns,
	problemBestFitPath,
} from "../../lib/problem-finder"

test("every problem points at real service pages", () => {
	for (const problem of finderProblems) {
		assert.equal(
			problemBestFitPath(problem),
			`/service-offerings/${problem.services[0].slug}`,
		)
		for (const service of problem.services) {
			assert.ok(
				existsSync(`content/services/${service.slug}.md`),
				`${problem.id}: no service page for ${service.slug}`,
			)
		}
	}
	assert.equal(
		problemBestFitPath(finderProblems[0]!),
		"/service-offerings/drain-cleaning",
	)
})

test("homepage symptom list is crawlable links to the best-fit service", () => {
	const html = renderToStaticMarkup(
		createElement(ProblemFinder, {
			problems: finderProblems,
			quoteEmailReady: false,
			spokes: finderSpokes,
			towns: finderTowns,
		}),
	)
	assert.ok(html.includes("problem-finder-title"), html)
	assert.doesNotMatch(html, /<select\b/)
	assert.ok(html.includes('href="/service-areas"'), html)
	assert.ok(html.includes("Get a Free Quote"), html)
	for (const problem of finderProblems) {
		const href = problemBestFitPath(problem)
		assert.ok(
			html.includes(`href="${href}"`),
			`${problem.id} missing href ${href}`,
		)
		const encodedLabel = problem.label.replaceAll("'", "&#x27;")
		assert.ok(
			html.includes(problem.label) || html.includes(encodedLabel),
			problem.label,
		)
		assert.ok(
			html.includes(problem.services[0].label),
			problem.services[0].label,
		)
	}
})

test("problems are unique and every town has a page", () => {
	const ids = finderProblems.map((problem) => problem.id)
	assert.equal(new Set(ids).size, ids.length)
	assert.ok(finderTowns.length >= 30)
	for (const town of finderTowns) {
		assert.match(
			town.href,
			/^\/service-area\/[a-z-]+-ca-plumbing-septic-services$/,
		)
	}
})

test("local links only go to local pages that exist", () => {
	for (const spoke of finderSpokes) {
		const [city, service] = spoke.split("/")
		assert.ok(getCityServicePage(city!, service!), spoke)
	}
})
