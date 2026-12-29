import assert from "node:assert/strict"
import fs from "node:fs"

import { pageViewCookieToken, pageViewKey } from "../../lib/page-views/keys"
import {
	attachViewStats,
	parseArchiveSort,
	sortArchiveItems,
} from "../../lib/page-views/ranking"
import {
	appendSeenToken,
	hasSeenToken,
	parseSeenCookie,
} from "../../lib/page-views/seen-cookie"
import {
	dailyCutoffDay,
	pruneDaily,
	statsForRecord,
	trendingScore,
	utcDay,
	utcDayNow,
} from "../../lib/page-views/stats"
import {
	incrementPageView,
	readPageViewStore,
} from "../../lib/page-views/store"
import type { PageViewStore } from "../../lib/page-views/types"
import { setWorkerDb } from "../../lib/worker-env"
import { MemoryD1Database } from "./mock-d1"

assert.equal(pageViewKey("service", "drain-cleaning"), "service:drain-cleaning")
assert.equal(parseArchiveSort("popular"), "popular")
assert.equal(parseArchiveSort("nope"), "default")

const today = utcDay(new Date("2026-07-30T12:00:00.000Z"))
const yesterdayDate = new Date(`${today}T00:00:00.000Z`)
yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1)
const yesterday = yesterdayDate.toISOString().slice(0, 10)

const record = {
	unique: 10,
	views: 25,
	daily: {
		[today]: 3,
		[yesterday]: 4,
		"2020-01-01": 99,
	},
}

assert.equal(trendingScore(record.daily, today, 7), 7)
assert.deepEqual(pruneDaily(record.daily, today, 30)["2020-01-01"], undefined)
assert.equal(statsForRecord(record, today).trending, 7)

const tokenA = pageViewCookieToken("tip", "slow-drains")
const tokenB = pageViewCookieToken("service", "drain-cleaning")
assert.notEqual(tokenA, tokenB)
assert.equal(hasSeenToken(undefined, tokenA), false)
const cookie = appendSeenToken(undefined, tokenA)
assert.equal(hasSeenToken(cookie, tokenA), true)
assert.deepEqual(parseSeenCookie(cookie), [tokenA])

const store: PageViewStore = {
	version: 1,
	updatedAt: null,
	pages: {
		"tip:a": { unique: 5, views: 9, daily: { [today]: 5 } },
		"tip:b": { unique: 2, views: 20, daily: { [today]: 1, [yesterday]: 8 } },
		"tip:c": { unique: 8, views: 8, daily: {} },
	},
}

const items = attachViewStats(
	[
		{
			slug: "a",
			title: "A",
			description: "",
			category: "Tips",
			href: "/a",
			date: "2024-01-01",
		},
		{
			slug: "b",
			title: "B",
			description: "",
			category: "Tips",
			href: "/b",
			date: "2025-06-01",
		},
		{
			slug: "c",
			title: "C",
			description: "",
			category: "Tips",
			href: "/c",
			date: "2023-01-01",
		},
	],
	store,
	"tip",
	today,
)

assert.deepEqual(
	sortArchiveItems(items, "popular").map((item) => item.slug),
	["c", "a", "b"],
)
assert.deepEqual(
	sortArchiveItems(items, "trending").map((item) => item.slug),
	["b", "a", "c"],
)
assert.deepEqual(
	sortArchiveItems(items, "newest").map((item) => item.slug),
	["b", "a", "c"],
)

for (const file of [
	"components/content-card.tsx",
	"components/content-page.tsx",
	"components/service-landing-page.tsx",
	"components/related-content.tsx",
]) {
	const source = fs.readFileSync(file, "utf8")
	assert.doesNotMatch(
		source,
		/PageViewsStat|Page interest|unique views/,
		`${file} must not show public unique-view counters`,
	)
}

console.log("page view helpers ok")

{
	const db = new MemoryD1Database()
	setWorkerDb(db)
	try {
		const uniqueFirst = await incrementPageView("tip:d1", { unique: true })
		assert.equal(uniqueFirst.unique, 1)
		assert.equal(uniqueFirst.views, 1)
		const today = utcDayNow()
		assert.equal(uniqueFirst.daily[today], 1)

		const returnVisit = await incrementPageView("tip:d1", { unique: false })
		assert.equal(returnVisit.unique, 1)
		assert.equal(returnVisit.views, 2)
		assert.equal(returnVisit.daily[today], 1)

		const uniqueSecond = await incrementPageView("tip:d1", { unique: true })
		assert.equal(uniqueSecond.unique, 2)
		assert.equal(uniqueSecond.views, 3)
		assert.equal(uniqueSecond.daily[today], 2)

		db.daily.set("tip:d1\t2020-01-01", 99)
		const store = await readPageViewStore()
		assert.equal(store.version, 1)
		assert.equal(typeof store.updatedAt, "string")
		assert.equal(store.pages["tip:d1"]?.unique, 2)
		assert.equal(store.pages["tip:d1"]?.views, 3)
		assert.equal(store.pages["tip:d1"]?.daily[today], 2)
		assert.equal(store.pages["tip:d1"]?.daily["2020-01-01"], undefined)
		assert.ok(today >= dailyCutoffDay(today))

		db.failNext = true
		const retried = await incrementPageView("tip:retry", { unique: true })
		assert.equal(retried.unique, 1)
		assert.equal(retried.views, 1)
		assert.equal(db.pages.get("tip:retry")?.views, 1)

		// Fail a SELECT after both increments. Retrying must count one visit.
		db.failNextRead = true
		const key = "tip:read-retry"
		const recovered = await incrementPageView(key, { unique: true })
		assert.equal(db.failNextRead, false)
		assert.equal(recovered.views, 1)
		assert.equal(recovered.unique, 1)
		assert.equal(recovered.daily[today], 1)
		assert.equal(db.pages.get(key)?.views, 1)
		assert.equal(db.daily.get(`${key}\t${today}`), 1)
	} finally {
		setWorkerDb(null)
	}
}

console.log("page view D1 store ok")
