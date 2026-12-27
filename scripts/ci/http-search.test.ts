import assert from "node:assert/strict"
import test from "node:test"

import { asSearchString } from "../../lib/http"

test("asSearchString keeps numeric query values from TanStack search parsing", () => {
	assert.equal(asSearchString("2"), "2")
	assert.equal(asSearchString(2), "2")
	assert.equal(asSearchString(0), "0")
	assert.equal(asSearchString([3]), "3")
	assert.equal(asSearchString(["popular"]), "popular")
	assert.equal(asSearchString(""), undefined)
	assert.equal(asSearchString(Number.NaN), undefined)
	assert.equal(asSearchString(undefined), undefined)
})
