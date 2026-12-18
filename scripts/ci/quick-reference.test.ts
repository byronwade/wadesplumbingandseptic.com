import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import matter from "gray-matter"

import {
	countySepticQuickFacts,
	episodeQuickFacts,
	factsPageQuickFacts,
	leaksAndLogicHubQuickFacts,
	pexLeakQuickFacts,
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
	assert.equal(leaksAndLogicHubQuickFacts.length, 3)
	assert.equal(factsPageQuickFacts[0], countySepticQuickFacts)
	assert.ok(factsPageQuickFacts.includes(pexLeakQuickFacts))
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
