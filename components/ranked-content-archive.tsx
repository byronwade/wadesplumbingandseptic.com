import { DefaultFilterableArchive } from "@/components/filterable-archive"
import { RequestArchive } from "@/components/request-archive"
import { toArchiveItem } from "@/lib/archive"
import { getCollection } from "@/lib/content"
import { rankItemsWithLiveStats } from "@/lib/page-views/live"
import {
	sortArchiveItems,
	type ArchiveSort,
	type RankedArchiveItem,
} from "@/lib/page-views/ranking"

export type ArchiveSearchParams = {
	category?: string | string[]
	page?: string | string[]
	sort?: string | string[]
}

export async function loadRankedArchiveItems(
	variant: "service" | "tip",
	sort: ArchiveSort = "default",
	lockedSort = false,
) {
	const documents =
		variant === "service"
			? await getCollection("services")
			: await getCollection("posts")
	const items = documents.map((document) =>
		variant === "service"
			? toArchiveItem(
					document,
					`/service-offerings/${document.slug}`,
					document.category ?? "Plumbing",
				)
			: toArchiveItem(
					document,
					`/${document.slug}`,
					document.category ?? "Expert Tips",
				),
	)
	const withStats = await rankItemsWithLiveStats(items, variant)
	return lockedSort ? sortArchiveItems(withStats, sort) : withStats
}

export function RankedContentArchive({
	variant,
	pathname,
	searchParams,
	items,
	pageSize,
	allLabel,
	emptyLabel,
	noun,
	showFilters = true,
	lockedSort = false,
}: {
	variant: "service" | "tip"
	pathname: string
	items: RankedArchiveItem[]
	searchParams?: ArchiveSearchParams
	pageSize: number
	allLabel: string
	emptyLabel: string
	noun: { singular: string; plural: string }
	showFilters?: boolean
	/** When true, hide the sort control (dedicated popular/trending pages). */
	lockedSort?: boolean
}) {
	const ranked = items
	const archive = {
		allLabel,
		emptyLabel,
		items: ranked,
		lockedSort,
		noun,
		pageSize,
		pathname,
		showFilters,
		showSort: !lockedSort,
		variant,
	}

	if (!searchParams) {
		return <DefaultFilterableArchive {...archive} />
	}

	return <RequestArchive {...archive} searchParams={searchParams} />
}
