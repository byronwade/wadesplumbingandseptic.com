import type { Route } from "next"
import Link from "next/link"

import { ArchiveQuerySelect } from "@/components/archive-query-select"
import { ContentCard } from "@/components/content-card"
import { ArrowLeft, ArrowRight } from "@/components/icons"
import {
	archiveSearchHref,
	buildArchiveFilters,
	filterArchiveItems,
	paginateArchiveItems,
	resolveArchiveCategory,
	type ArchiveItem,
	type ArchiveQueryInput,
} from "@/lib/archive"
import {
	parseArchiveSort,
	sortArchiveItems,
	type ArchiveSort,
	type RankedArchiveItem,
} from "@/lib/page-views/ranking"
import { cn } from "@/lib/utils"

const SORT_OPTIONS: Array<{ value: ArchiveSort; label: string }> = [
	{ value: "default", label: "Default" },
	{ value: "popular", label: "Most popular" },
	{ value: "trending", label: "Trending" },
	{ value: "newest", label: "Newest" },
]

const DEFAULT_PAGE_SIZE = 12

export type FilterableArchiveProps = {
	items: ArchiveItem[]
	pathname: string
	variant: "service" | "tip"
	query?: ArchiveQueryInput
	pageSize?: number
	allLabel?: string
	emptyLabel?: string
	noun?: { singular: string; plural: string }
	showFilters?: boolean
	showSort?: boolean
	lockedSort?: boolean
}

function parsePage(value: string | number | null | undefined) {
	const page = typeof value === "number" ? value : Number(value ?? "1")
	return Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1
}

function FilterChip({
	label,
	count,
	selected,
	href,
}: {
	label: string
	count: number
	selected: boolean
	href: string
}) {
	return (
		<Link
			aria-current={selected ? "page" : undefined}
			className={cn("chip", selected && "chip-on")}
			href={href as Route}
			prefetch={false}
			scroll={false}
		>
			{label}
			<span className="chip-count">{count}</span>
		</Link>
	)
}

function SortChip({
	label,
	selected,
	href,
}: {
	label: string
	selected: boolean
	href: string
}) {
	return (
		<Link
			aria-current={selected ? "page" : undefined}
			className={cn("sort-chip", selected && "sort-chip-on")}
			href={href as Route}
			prefetch={false}
			scroll={false}
		>
			{label}
		</Link>
	)
}

export function ArchiveList({
	items,
	pathname,
	variant,
	query = {},
	pageSize = DEFAULT_PAGE_SIZE,
	allLabel = "All",
	emptyLabel = "No results in this filter.",
	noun = { singular: "item", plural: "items" },
	showFilters = true,
	showSort = false,
	lockedSort = false,
}: FilterableArchiveProps) {
	const requestedCategory =
		typeof query.category === "string" ? query.category : null
	const requestedPage = parsePage(query.page)
	const activeSort = lockedSort
		? parseArchiveSort(
				pathname.endsWith("/trending")
					? "trending"
					: pathname.endsWith("/popular")
						? "popular"
						: typeof query.sort === "string"
							? query.sort
							: null,
			)
		: parseArchiveSort(typeof query.sort === "string" ? query.sort : null)

	const filters = buildArchiveFilters(items)
	const activeCategory = resolveArchiveCategory(filters, requestedCategory)
	const canFilter = showFilters && filters.length > 1
	const sortOptions = SORT_OPTIONS.filter((option) =>
		variant === "service" ? option.value !== "newest" : true,
	)
	const ranked = items.map((item) => ({
		...item,
		uniqueViews: item.uniqueViews ?? 0,
		totalViews: item.totalViews ?? 0,
		trendingScore: item.trendingScore ?? 0,
	})) satisfies RankedArchiveItem[]
	const sorted = sortArchiveItems(ranked, activeSort)
	const filtered = canFilter
		? filterArchiveItems(sorted, activeCategory)
		: sorted
	const { page, pageCount, pageItems, total } = paginateArchiveItems(
		filtered,
		requestedPage,
		pageSize,
	)

	const countLabel = `${total} ${total === 1 ? noun.singular : noun.plural}`
	const activeFilter = filters.find((filter) => filter.key === activeCategory)
	const heading = activeFilter && canFilter ? activeFilter.label : allLabel
	const allSelected = activeCategory === null
	const sortVisible = showSort && !lockedSort
	const activeSortLabel =
		sortOptions.find((option) => option.value === activeSort)?.label ??
		"Default"
	const showControls = canFilter || sortVisible
	const currentQuery: ArchiveQueryInput = {
		category: activeCategory,
		sort: sortVisible ? activeSort : null,
		page,
	}

	return (
		<section className={cn(variant === "tip" && "surface-paper")}>
			<div className="container-shell section-y">
				<div
					className="border-border mb-[var(--space-block)] border-b pb-6"
					id="archive-filters"
				>
					<div className="section-head">
						<p className="spec-label">{countLabel}</p>
						<h2 className="type-title">{heading}</h2>
						{sortVisible && activeSort !== "default" ? (
							<p className="type-meta text-muted-foreground">
								Sorted by {activeSortLabel.toLowerCase()}
							</p>
						) : null}
					</div>

					{showControls ? (
						<>
							<div className="mt-6 grid gap-3 sm:hidden">
								{canFilter ? (
									<ArchiveQuerySelect
										id="archive-category"
										label="Category"
										name="category"
										query={currentQuery}
										value={activeCategory ?? "all"}
									>
										<option value="all">
											{allLabel} ({items.length})
										</option>
										{filters.map((filter) => (
											<option key={filter.key} value={filter.key}>
												{filter.label} ({filter.count})
											</option>
										))}
									</ArchiveQuerySelect>
								) : null}
								{sortVisible ? (
									<ArchiveQuerySelect
										id="archive-sort"
										label="Sort"
										name="sort"
										query={currentQuery}
										value={activeSort}
									>
										{sortOptions.map((option) => (
											<option key={option.value} value={option.value}>
												{option.label}
											</option>
										))}
									</ArchiveQuerySelect>
								) : null}
							</div>

							<div className="mt-6 hidden space-y-5 sm:block">
								{sortVisible ? (
									<div className="flex flex-wrap items-center gap-2">
										<p className="spec-tag mr-1">Sort</p>
										{sortOptions.map((option) => (
											<SortChip
												href={archiveSearchHref(pathname, {
													category: activeCategory,
													sort: option.value,
													page: null,
												})}
												key={option.value}
												label={option.label}
												selected={activeSort === option.value}
											/>
										))}
									</div>
								) : null}

								{canFilter ? (
									<div
										aria-label="Filter by category"
										className="chip-rail"
										role="group"
									>
										<FilterChip
											count={items.length}
											href={archiveSearchHref(pathname, {
												category: "all",
												sort: sortVisible ? activeSort : null,
												page: null,
											})}
											label={allLabel}
											selected={allSelected}
										/>
										{filters.map((filter) => (
											<FilterChip
												count={filter.count}
												href={archiveSearchHref(pathname, {
													category: filter.key,
													sort: sortVisible ? activeSort : null,
													page: null,
												})}
												key={filter.key}
												label={filter.label}
												selected={activeCategory === filter.key}
											/>
										))}
									</div>
								) : null}
							</div>
						</>
					) : null}
				</div>

				{pageItems.length ? (
					<div className="card-rail defer-paint">
						{pageItems.map((item, index) => (
							<ContentCard
								featured={index === 0}
								item={item}
								key={item.slug}
								preferTrending={activeSort === "trending"}
								variant={variant}
							/>
						))}
					</div>
				) : (
					<p className="text-muted-foreground py-16 text-center text-sm font-semibold">
						{emptyLabel}
					</p>
				)}

				{pageCount > 1 ? (
					<nav
						aria-label="Pagination"
						className="border-border mt-[var(--space-block)] flex flex-col items-stretch justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center"
					>
						<p className="type-meta font-semibold tabular-nums">
							Page {page} of {pageCount}
							<span className="text-muted-foreground font-normal">
								{" "}
								· showing {(page - 1) * pageSize + 1} to{" "}
								{Math.min(page * pageSize, total)} of {total}
							</span>
						</p>
						<div className="flex w-full items-center gap-2 sm:w-auto">
							{page <= 1 ? (
								<span className="btn btn-outline btn-sm pointer-events-none min-w-0 flex-1 opacity-45 sm:min-w-28 sm:flex-none">
									<ArrowLeft />
									Previous
								</span>
							) : (
								<Link
									className="btn btn-outline btn-sm min-w-0 flex-1 sm:min-w-28 sm:flex-none"
									href={
										archiveSearchHref(pathname, {
											category: activeCategory,
											sort: sortVisible ? activeSort : null,
											page: page - 1,
										}) as Route
									}
									prefetch={false}
								>
									<ArrowLeft />
									Previous
								</Link>
							)}
							{page >= pageCount ? (
								<span className="btn btn-outline btn-sm pointer-events-none min-w-0 flex-1 opacity-45 sm:min-w-28 sm:flex-none">
									Next
									<ArrowRight />
								</span>
							) : (
								<Link
									className="btn btn-outline btn-sm min-w-0 flex-1 sm:min-w-28 sm:flex-none"
									href={
										archiveSearchHref(pathname, {
											category: activeCategory,
											sort: sortVisible ? activeSort : null,
											page: page + 1,
										}) as Route
									}
									prefetch={false}
								>
									Next
									<ArrowRight />
								</Link>
							)}
						</div>
					</nav>
				) : null}
			</div>
		</section>
	)
}

/** Default (no-query) archive. Safe for a Suspense fallback and the static shell. */
export function DefaultFilterableArchive(props: FilterableArchiveProps) {
	return <ArchiveList {...props} query={{}} />
}

export function FilterableArchive(props: FilterableArchiveProps) {
	return <ArchiveList {...props} />
}
