import { promises as fs } from "node:fs"
import path from "node:path"

import {
	dailyCutoffDay,
	emptyPageViewRecord,
	pruneDaily,
	utcDayNow,
} from "@/lib/page-views/stats"
import {
	PAGE_VIEW_STORE_VERSION,
	type PageViewDaily,
	type PageViewRecord,
	type PageViewStore,
} from "@/lib/page-views/types"
import { getWorkerDb, type D1DatabaseLike } from "@/lib/worker-env"

const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "page-views.json")

function emptyStore(): PageViewStore {
	return {
		version: PAGE_VIEW_STORE_VERSION,
		updatedAt: null,
		pages: {},
	}
}

function normalizeStore(value: unknown): PageViewStore {
	if (!value || typeof value !== "object") return emptyStore()
	const candidate = value as Partial<PageViewStore>
	const pages: Record<string, PageViewRecord> = {}

	if (candidate.pages && typeof candidate.pages === "object") {
		for (const [key, record] of Object.entries(candidate.pages)) {
			if (!record || typeof record !== "object") continue
			pages[key] = {
				unique: Math.max(0, Number(record.unique) || 0),
				views: Math.max(0, Number(record.views) || 0),
				daily:
					record.daily && typeof record.daily === "object"
						? Object.fromEntries(
								Object.entries(record.daily).filter(
									([, count]) => typeof count === "number" && count > 0,
								),
							)
						: {},
			}
		}
	}

	return {
		version: PAGE_VIEW_STORE_VERSION,
		updatedAt:
			typeof candidate.updatedAt === "string" ? candidate.updatedAt : null,
		pages,
	}
}

async function readLocalStore() {
	try {
		const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8")
		return normalizeStore(JSON.parse(raw) as unknown)
	} catch {
		return emptyStore()
	}
}

async function writeLocalStore(store: PageViewStore) {
	await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true })
	await fs.writeFile(
		LOCAL_STORE_PATH,
		`${JSON.stringify(store, null, "\t")}\n`,
		"utf8",
	)
}

type PageViewRow = {
	key: string
	unique_views: number
	views: number
	updated_at: string
}

type PageViewDailyRow = {
	key: string
	day: string
	count: number
}

function asCount(value: unknown) {
	return Math.max(0, Number(value) || 0)
}

function dailyFromRows(
	rows: Array<{ day?: unknown; count?: unknown }> | undefined,
): PageViewDaily {
	const daily: PageViewDaily = {}
	for (const row of rows ?? []) {
		const count = asCount(row.count)
		if (count > 0 && typeof row.day === "string") daily[row.day] = count
	}
	return daily
}

function d1ResultRows<T extends Record<string, unknown>>(value: unknown): T[] {
	if (!value || typeof value !== "object") return []
	const results = (value as { results?: unknown }).results
	return Array.isArray(results) ? (results as T[]) : []
}

async function readD1Store(db: D1DatabaseLike): Promise<PageViewStore> {
	const cutoff = dailyCutoffDay(utcDayNow())
	const pagesResult = await db
		.prepare("SELECT key, unique_views, views, updated_at FROM page_views")
		.all<PageViewRow>()
	const dailyResult = await db
		.prepare("SELECT key, day, count FROM page_views_daily WHERE day >= ?")
		.bind(cutoff)
		.all<PageViewDailyRow>()

	const pages: Record<string, PageViewRecord> = {}
	let updatedAt: string | null = null

	for (const row of pagesResult.results ?? []) {
		if (typeof row.key !== "string" || !row.key) continue
		pages[row.key] = {
			unique: asCount(row.unique_views),
			views: asCount(row.views),
			daily: {},
		}
		if (
			typeof row.updated_at === "string" &&
			(!updatedAt || row.updated_at > updatedAt)
		) {
			updatedAt = row.updated_at
		}
	}

	for (const row of dailyResult.results ?? []) {
		if (typeof row.key !== "string" || !row.key) continue
		const current = pages[row.key] ?? emptyPageViewRecord()
		const count = asCount(row.count)
		if (count > 0 && typeof row.day === "string") {
			current.daily[row.day] = count
		}
		pages[row.key] = current
	}

	return {
		version: PAGE_VIEW_STORE_VERSION,
		updatedAt,
		pages,
	}
}

async function incrementPageViewD1(
	db: D1DatabaseLike,
	key: string,
	unique: boolean,
): Promise<PageViewRecord> {
	const today = utcDayNow()
	const cutoff = dailyCutoffDay(today)
	const now = new Date().toISOString()
	const uniqueDelta = unique ? 1 : 0

	const writes = [
		db
			.prepare(
				`INSERT INTO page_views (key, unique_views, views, updated_at)
VALUES (?, ?, 1, ?)
ON CONFLICT(key) DO UPDATE SET
	unique_views = unique_views + excluded.unique_views,
	views = views + 1,
	updated_at = excluded.updated_at`,
			)
			.bind(key, uniqueDelta, now),
	]

	if (unique) {
		writes.push(
			db
				.prepare(
					`INSERT INTO page_views_daily (key, day, count)
VALUES (?, ?, 1)
ON CONFLICT(key, day) DO UPDATE SET count = count + 1`,
				)
				.bind(key, today),
		)
	}

	writes.push(
		db
			.prepare("SELECT unique_views, views FROM page_views WHERE key = ?")
			.bind(key),
		db
			.prepare(
				"SELECT day, count FROM page_views_daily WHERE key = ? AND day >= ?",
			)
			.bind(key, cutoff),
	)

	const results = await db.batch(writes)
	const row = d1ResultRows<{ unique_views: number; views: number }>(
		results.at(-2),
	)[0]
	const dailyRows = d1ResultRows<{ day: string; count: number }>(results.at(-1))

	return {
		unique: asCount(row?.unique_views),
		views: asCount(row?.views),
		daily: dailyFromRows(dailyRows),
	}
}

/**
 * Page-view store.
 * - Production Worker: Cloudflare D1 (`DB` binding)
 * - Local/dev and Node tests: `data/page-views.json` when D1 is not bound
 */
export async function readPageViewStore(): Promise<PageViewStore> {
	const db = getWorkerDb()
	if (db) {
		try {
			return await readD1Store(db)
		} catch (error) {
			console.error("page-views: failed to read D1 store", error)
		}
	}
	return readLocalStore()
}

export async function writePageViewStore(store: PageViewStore) {
	if (getWorkerDb()) return
	await writeLocalStore(store)
}

export async function incrementPageView(
	key: string,
	options: { unique: boolean },
): Promise<PageViewRecord> {
	const db = getWorkerDb()
	if (db) {
		let attempt = 0
		while (attempt < 3) {
			attempt += 1
			try {
				return await incrementPageViewD1(db, key, options.unique)
			} catch (error) {
				console.error("page-views: D1 write retry", attempt, error)
			}
		}
		return emptyPageViewRecord()
	}

	const today = utcDayNow()
	let attempt = 0
	let lastRecord = emptyPageViewRecord()

	while (attempt < 3) {
		attempt += 1
		const store = await readPageViewStore()
		const current = store.pages[key] ?? emptyPageViewRecord()
		const daily = pruneDaily(current.daily, today)
		const next: PageViewRecord = {
			unique: current.unique + (options.unique ? 1 : 0),
			views: current.views + 1,
			daily: options.unique
				? { ...daily, [today]: (daily[today] ?? 0) + 1 }
				: daily,
		}

		store.pages[key] = next
		store.updatedAt = new Date().toISOString()

		try {
			await writePageViewStore(store)
			return next
		} catch (error) {
			lastRecord = next
			console.error("page-views: write retry", attempt, error)
		}
	}

	return lastRecord
}
