import { Suspense } from "react"

import { DefaultFilterableArchive } from "@/components/filterable-archive"
import { RequestArchive } from "@/components/request-archive"
import { toArchiveItem, type ArchiveItem } from "@/lib/archive"
import { getCollection } from "@/lib/content"
import { sortArchiveItems, type ArchiveSort } from "@/lib/page-views/ranking"
import { rankItemsWithLiveStats } from "@/lib/page-views/live"

async function serviceItems() {
	const services = await getCollection("services")
	return services.map((service) =>
		toArchiveItem(
			service,
			`/service-offerings/${service.slug}`,
			service.category ?? "Plumbing",
		),
	)
}

async function tipItems() {
	const posts = await getCollection("posts")
	return posts.map((post) =>
		toArchiveItem(post, `/${post.slug}`, post.category ?? "Expert Tips"),
	)
}

async function archiveItems(variant: "service" | "tip") {
	switch (variant) {
		case "service":
			return serviceItems()
		case "tip":
			return tipItems()
		default: {
			const exhaustive: never = variant
			throw new Error(`Unhandled archive variant: ${exhaustive}`)
		}
	}
}

export async function RankedContentArchive({
	variant,
	sort = "default",
	pageSize,
	allLabel,
	emptyLabel,
	noun,
	showFilters = true,
	lockedSort = false,
}: {
	variant: "service" | "tip"
	sort?: ArchiveSort
	pageSize: number
	allLabel: string
	emptyLabel: string
	noun: { singular: string; plural: string }
	showFilters?: boolean
	/** When true, hide the sort control (dedicated popular/trending pages). */
	lockedSort?: boolean
}) {
	const items: ArchiveItem[] = await archiveItems(variant)
	const withStats = await rankItemsWithLiveStats(items, variant)
	const ranked = lockedSort ? sortArchiveItems(withStats, sort) : withStats
	const archive = {
		allLabel,
		emptyLabel,
		items: ranked,
		lockedSort,
		noun,
		pageSize,
		showFilters,
		showSort: !lockedSort,
		variant,
	}

	/* RequestArchive awaits io() so useSearchParams does not duplicate tags.
	   Ranked cards are already known, so the static shell can show them
	   instead of a loading placeholder. */
	return (
		<Suspense fallback={<DefaultFilterableArchive {...archive} />}>
			<RequestArchive {...archive} />
		</Suspense>
	)
}
