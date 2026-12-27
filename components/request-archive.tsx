import type { ComponentProps } from "react"

import { ArchiveList } from "@/components/filterable-archive"
import { queryFromSearchParams } from "@/lib/archive"

export function RequestArchive({
	searchParams,
	...props
}: Omit<ComponentProps<typeof ArchiveList>, "query"> & {
	searchParams: {
		category?: string | string[]
		page?: string | string[]
		sort?: string | string[]
	}
}) {
	const search = searchParams
	return <ArchiveList {...props} query={queryFromSearchParams(search)} />
}
