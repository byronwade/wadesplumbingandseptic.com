export type ArchiveQueryInput = {
	category?: string | null
	page?: number | null
	sort?: string | null
}

/** Build `?category=&sort=&page=` for archive filters. Page 1 and default sort are omitted. */
export function archiveSearchHref(
	pathname: string,
	query: ArchiveQueryInput,
): string {
	const params = new URLSearchParams()
	if (query.category && query.category !== "all") {
		params.set("category", query.category)
	}
	if (query.sort && query.sort !== "default") {
		params.set("sort", query.sort)
	}
	if (query.page && query.page > 1) {
		params.set("page", String(query.page))
	}
	const qs = params.toString()
	return qs ? `${pathname}?${qs}` : pathname
}

export function firstSearchValue(
	value: string | string[] | undefined,
): string | undefined {
	if (Array.isArray(value)) return value[0]
	return value
}

export function queryFromSearchParams(search: {
	category?: string | string[]
	page?: string | string[]
	sort?: string | string[]
}): ArchiveQueryInput {
	const pageValue = firstSearchValue(search.page)
	const page = pageValue ? Number(pageValue) : undefined
	return {
		category: firstSearchValue(search.category) ?? null,
		page: Number.isFinite(page) ? page : null,
		sort: firstSearchValue(search.sort) ?? null,
	}
}

export type ArchiveItem = {
	slug: string
	title: string
	description: string
	category: string
	href: string
	image?: string
	imageAlt?: string
	date?: string
	/** Lifetime unique viewers when view stats are attached. */
	uniqueViews?: number
	/** Lifetime loads when view stats are attached. */
	totalViews?: number
	/** Trailing-window unique viewers when view stats are attached. */
	trendingScore?: number
}

export type ArchiveFilter = {
	key: string
	label: string
	count: number
}

/** Shorter chip labels for long WordPress category names. */
const SHORT_LABELS: Record<string, string> = {
	"Septic Issues in Santa Cruz County": "Septic Issues",
	"Plumbing Maintenance": "Maintenance",
	"Plumbing Tips": "Plumbing Tips",
	"Septic Maintenance": "Septic Care",
	"DIY Projects": "DIY",
	"Santa Cruz Plumbing": "Santa Cruz",
}

export function archiveCategoryKey(category: string) {
	return category
		.toLowerCase()
		.replace(/&/g, "and")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "")
}

export function archiveCategoryLabel(category: string) {
	return SHORT_LABELS[category] ?? category
}

export function toArchiveItem(
	document: {
		slug: string
		title: string
		description: string
		category?: string
		image?: string
		imageAlt?: string
		date?: string
	},
	href: string,
	fallbackCategory: string,
): ArchiveItem {
	return {
		slug: document.slug,
		title: document.title,
		description: document.description,
		category: document.category ?? fallbackCategory,
		href,
		image: document.image,
		imageAlt: document.imageAlt,
		date: document.date,
	}
}

export function buildArchiveFilters(items: ArchiveItem[]): ArchiveFilter[] {
	const counts = new Map<string, { label: string; count: number }>()

	for (const item of items) {
		const key = archiveCategoryKey(item.category)
		const existing = counts.get(key)
		if (existing) {
			existing.count += 1
		} else {
			counts.set(key, {
				label: archiveCategoryLabel(item.category),
				count: 1,
			})
		}
	}

	return [...counts.entries()]
		.map(([key, value]) => ({
			key,
			label: value.label,
			count: value.count,
		}))
		.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

/**
 * Resolve a URL category param against the filters built from the current
 * inventory. Unknown keys (typos, stale bookmarks) fall back to "all" so the
 * archive does not render an empty, unselectable state.
 */
export function resolveArchiveCategory(
	filters: ArchiveFilter[],
	categoryKey: string | null | undefined,
): string | null {
	if (!categoryKey || categoryKey === "all") return null
	return filters.some((filter) => filter.key === categoryKey)
		? categoryKey
		: null
}

export function filterArchiveItems(
	items: ArchiveItem[],
	categoryKey: string | null,
): ArchiveItem[] {
	if (!categoryKey || categoryKey === "all") return items
	return items.filter(
		(item) => archiveCategoryKey(item.category) === categoryKey,
	)
}

export function paginateArchiveItems<T>(
	items: T[],
	page: number,
	pageSize: number,
): {
	page: number
	pageCount: number
	pageItems: T[]
	total: number
} {
	const total = items.length
	const pageCount = Math.max(1, Math.ceil(total / pageSize) || 1)
	const safePage = Math.min(Math.max(1, page), pageCount)
	const start = (safePage - 1) * pageSize

	return {
		page: safePage,
		pageCount,
		pageItems: items.slice(start, start + pageSize),
		total,
	}
}
