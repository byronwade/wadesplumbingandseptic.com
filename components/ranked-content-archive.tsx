import { Suspense } from "react"

import { ArchivePending } from "@/components/archive-pending"
import { DefaultFilterableArchive } from "@/components/filterable-archive"
import { RequestArchive } from "@/components/request-archive"
import { toArchiveItem, type ArchiveItem } from "@/lib/archive"
import { getCollection } from "@/lib/content"
import { rankItemsWithLiveStats } from "@/lib/page-views/live"
import { sortArchiveItems, type ArchiveSort } from "@/lib/page-views/ranking"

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

export type ArchiveSearchParams = Promise<{
	category?: string | string[]
	page?: string | string[]
	sort?: string | string[]
}>

export async function RankedContentArchive({
	variant,
	pathname,
	searchParams,
	sort = "default",
	pageSize,
	allLabel,
	emptyLabel,
	noun,
	showFilters = true,
	lockedSort = false,
}: {
	variant: "service" | "tip"
	pathname: string
	searchParams?: ArchiveSearchParams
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
		pathname,
		showFilters,
		showSort: !lockedSort,
		variant,
	}

	if (!searchParams) {
		return <DefaultFilterableArchive {...archive} />
	}

	/* RequestArchive awaits searchParams so useSearchParams is not needed.
	   The fallback is a heading only: a full-card shell would duplicate the
	   streamed archive in the HTML. GuideDirectory still lists every link. */
	return (
		<Suspense
			fallback={
				<ArchivePending count={ranked.length} label={allLabel} noun={noun} />
			}
		>
			<RequestArchive {...archive} searchParams={searchParams} />
		</Suspense>
	)
}
