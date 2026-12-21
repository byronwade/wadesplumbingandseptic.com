import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import {
	compareQuickFacts,
	countySepticQuickFacts,
	episodeQuickFacts,
	factsPageQuickFacts,
	hoseBibbVacuumBreakerQuickFacts,
	leaksAndLogicHubQuickFacts,
	pexLeakQuickFacts,
	prvQuickFacts,
	quickFactsMarkdown,
	quickFactsPlainText,
} from "../../lib/quick-reference"

const postsDir = path.join("content", "posts")

test("every Leaks & Logic episode has a Quick Reference block in markdown", () => {
	for (const [slug, block] of Object.entries(episodeQuickFacts)) {
		const file = path.join(postsDir, `${slug}.md`)
		assert.ok(fs.existsSync(file), file)
		const { content } = matter(fs.readFileSync(file, "utf8"))
		assert.match(content, /^## Quick reference\s*$/m, `${slug} heading`)
		assert.ok(content.includes(block.intro), `${slug} intro`)
		for (const row of block.rows) {
			assert.ok(content.includes(row.term), `${slug} missing ${row.term}`)
			assert.ok(
				content.includes(row.detail),
				`${slug} missing ${row.term} detail`,
			)
		}
	}
})

test("facts and hub stacks reuse the episode and county blocks", () => {
	assert.equal(leaksAndLogicHubQuickFacts.length, 5)
	assert.equal(factsPageQuickFacts[0], countySepticQuickFacts)
	assert.ok(factsPageQuickFacts.includes(pexLeakQuickFacts))
	assert.ok(factsPageQuickFacts.includes(prvQuickFacts))
	assert.ok(factsPageQuickFacts.includes(hoseBibbVacuumBreakerQuickFacts))
	assert.match(quickFactsMarkdown(countySepticQuickFacts), /7\.38\.216/)
	assert.match(quickFactsPlainText(factsPageQuickFacts), /3 to 5 years/)
	assert.match(
		quickFactsPlainText([pexLeakQuickFacts]),
		/Lawsuit claims are allegations/,
	)
})

test("Quick Reference copy stays inside verified claims", () => {
	const text = quickFactsPlainText(factsPageQuickFacts)
	assert.doesNotMatch(
		text,
		/master plumber|satisfaction guaranteed|since 2005|20\+ years|fast response|HomeAdvisor|same-day|same-week|0% financing|green patches|lush grass/i,
	)
	assert.match(text, /does not pump/)
	assert.match(text, /5 to 10 years/)
	assert.match(text, /less than 12 months/)
	assert.match(text, /250 gallons/)
	assert.match(text, /within 30 days of close/)
})

test("every compare page has a Quick Reference block in markdown", () => {
	const pagesDir = path.join("content", "pages", "compare")
	const banned =
		/master plumber|satisfaction guaranteed|since 2005|20\+ years|fast response|HomeAdvisor|same-day|same-week|0% financing|24\/7|emergency service|green patches|lush grass/i
	for (const [slug, block] of Object.entries(compareQuickFacts)) {
		const file = path.join(pagesDir, `${slug}.md`)
		assert.ok(fs.existsSync(file), file)
		const { content } = matter(fs.readFileSync(file, "utf8"))
		assert.match(content, /^## Quick reference\s*$/m, `${slug} heading`)
		assert.ok(content.includes(block.intro), `${slug} intro`)
		for (const row of block.rows) {
			assert.ok(content.includes(row.term), `${slug} missing ${row.term}`)
			assert.ok(
				content.includes(row.detail),
				`${slug} missing ${row.term} detail`,
			)
		}
		assert.match(content, /831\.225\.4344/, slug)
		assert.match(content, /support@wadesinc\.io/, slug)
		assert.match(content, /Monday to Friday, 9:00 AM to 5:00 PM/, slug)
		assert.match(content, /Quotes are free/, slug)
		assert.doesNotMatch(content, banned, slug)
		assert.match(quickFactsMarkdown(block), /^## Quick reference\s*$/m)
	}
})
