import type {
	D1DatabaseLike,
	D1PreparedStatementLike,
	D1ResultLike,
} from "../../lib/worker-env"

type PageRow = {
	unique_views: number
	views: number
	updated_at: string
}

type TipsRow = {
	id: string
	email: string
	source: string | null
	path: string | null
	created_at: string
	payload: string | null
}

type QuoteRow = {
	id: string
	created_at: string
	payload: string
}

function compactSql(sql: string) {
	return sql.replace(/\s+/g, " ").trim().toLowerCase()
}

function dailyKey(key: string, day: string) {
	return `${key}\t${day}`
}

class MemoryStatement implements D1PreparedStatementLike {
	constructor(
		private readonly db: MemoryD1Database,
		private readonly sql: string,
		private readonly values: unknown[] = [],
	) {}

	bind(...values: unknown[]) {
		return new MemoryStatement(this.db, this.sql, values)
	}

	async run() {
		return this.execute()
	}

	async first<T = Record<string, unknown>>() {
		const { results } = await this.execute()
		return (results[0] as T | undefined) ?? null
	}

	async all<T = Record<string, unknown>>(): Promise<D1ResultLike<T>> {
		const { results } = await this.execute()
		return { results: results as T[] }
	}

	private execute(): D1ResultLike<Record<string, unknown>> {
		if (this.db.failNext) {
			this.db.failNext = false
			throw new Error("D1 mock upstream failure")
		}

		const sql = compactSql(this.sql)
		if (this.db.failNextRead && sql.startsWith("select ")) {
			this.db.failNextRead = false
			throw new Error("D1 mock read failure")
		}
		const values = this.values

		if (sql.includes("insert") && sql.includes("page_views_daily")) {
			const key = String(values[0])
			const day = String(values[1])
			const mapKey = dailyKey(key, day)
			this.db.daily.set(mapKey, (this.db.daily.get(mapKey) ?? 0) + 1)
			return { results: [] }
		}

		if (sql.includes("insert") && sql.includes("into page_views")) {
			const key = String(values[0])
			const uniqueDelta = Number(values[1]) || 0
			const updatedAt = String(values[2])
			const current = this.db.pages.get(key)
			if (current) {
				this.db.pages.set(key, {
					unique_views: current.unique_views + uniqueDelta,
					views: current.views + 1,
					updated_at: updatedAt,
				})
			} else {
				this.db.pages.set(key, {
					unique_views: uniqueDelta,
					views: 1,
					updated_at: updatedAt,
				})
			}
			return { results: [] }
		}

		if (sql.includes("insert or ignore") && sql.includes("tips_signups")) {
			const row: TipsRow = {
				id: String(values[0]),
				email: String(values[1]),
				source: values[2] == null ? null : String(values[2]),
				path: values[3] == null ? null : String(values[3]),
				created_at: String(values[4]),
				payload: values[5] == null ? null : String(values[5]),
			}
			if (!this.db.tipsByEmail.has(row.email)) {
				this.db.tips.push(row)
				this.db.tipsByEmail.add(row.email)
			}
			return { results: [] }
		}

		if (sql.includes("insert") && sql.includes("quote_leads")) {
			this.db.quotes.push({
				id: String(values[0]),
				created_at: String(values[1]),
				payload: String(values[2]),
			})
			return { results: [] }
		}

		if (sql.includes("from page_views_daily")) {
			const wantsKey = sql.includes("key = ?")
			const keyFilter = wantsKey ? String(values[0]) : null
			const cutoff = String(wantsKey ? values[1] : values[0])
			const results: Record<string, unknown>[] = []
			for (const [mapKey, count] of this.db.daily) {
				const [key, day] = mapKey.split("\t")
				if (day < cutoff) continue
				if (keyFilter && key !== keyFilter) continue
				results.push(wantsKey ? { day, count } : { key, day, count })
			}
			return { results }
		}

		if (sql.includes("from page_views")) {
			if (sql.includes("where key = ?")) {
				const key = String(values[0])
				const row = this.db.pages.get(key)
				return {
					results: row
						? [{ unique_views: row.unique_views, views: row.views }]
						: [],
				}
			}
			const results: Record<string, unknown>[] = []
			for (const [key, row] of this.db.pages) {
				results.push({ key, ...row })
			}
			return { results }
		}

		throw new Error(`D1 mock does not handle SQL: ${this.sql}`)
	}
}

export class MemoryD1Database implements D1DatabaseLike {
	readonly pages = new Map<string, PageRow>()
	readonly daily = new Map<string, number>()
	readonly tips: TipsRow[] = []
	readonly tipsByEmail = new Set<string>()
	readonly quotes: QuoteRow[] = []
	failNext = false
	failNextRead = false

	prepare(query: string) {
		return new MemoryStatement(this, query)
	}

	async batch<T = unknown>(statements: D1PreparedStatementLike[]) {
		const snapshot = {
			pages: new Map(this.pages),
			daily: new Map(this.daily),
			tips: [...this.tips],
			tipsByEmail: new Set(this.tipsByEmail),
			quotes: [...this.quotes],
		}
		try {
			const results: Array<D1ResultLike<T> | unknown> = []
			for (const statement of statements) {
				results.push(await statement.run())
			}
			return results
		} catch (error) {
			this.pages.clear()
			for (const [key, row] of snapshot.pages) this.pages.set(key, row)
			this.daily.clear()
			for (const [key, count] of snapshot.daily) this.daily.set(key, count)
			this.tips.splice(0, this.tips.length, ...snapshot.tips)
			this.tipsByEmail.clear()
			for (const email of snapshot.tipsByEmail) this.tipsByEmail.add(email)
			this.quotes.splice(0, this.quotes.length, ...snapshot.quotes)
			throw error
		}
	}
}
