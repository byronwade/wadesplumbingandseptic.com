import assert from "node:assert/strict"
import test from "node:test"

import {
	stripFeaturedMarkdownImage,
	stripLeadingMarkdownImage,
} from "../../lib/sanitize-content"

const featured = "/images/work/completed-multi-tank.webp"

test("leading markdown images are stripped so the hero is not stacked twice", () => {
	const content = `![Hero](${featured})\n\nCounty rules reserve a second field.\n`
	assert.equal(
		stripLeadingMarkdownImage(content),
		"County rules reserve a second field.\n",
	)
})

test("the featured photo is stripped even when it sits after the first paragraph", () => {
	const content = `Santa Cruz County requires a reserved expansion area.

![Completed septic installation with tank lids at grade](${featured})

## Quick answer

- Keep the reserve clear.
`
	const stripped = stripFeaturedMarkdownImage(content, featured)
	assert.equal(stripped.includes(featured), false, stripped)
	assert.match(stripped, /Santa Cruz County requires a reserved expansion area/)
	assert.match(stripped, /## Quick answer/)
})

test("unrelated in-body photos stay when they are not the featured file", () => {
	const content = `Intro.

![Other work](/images/work/engineered-retaining-wall.webp)

More copy.
`
	const stripped = stripFeaturedMarkdownImage(
		content,
		"/images/work/completed-multi-tank.webp",
	)
	assert.match(stripped, /engineered-retaining-wall\.webp/)
})
