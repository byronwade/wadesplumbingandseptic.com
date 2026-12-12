"use client"

import type { Route } from "next"
import { usePathname, useRouter } from "next/navigation"
import { startTransition, type ReactNode } from "react"

import { archiveSearchHref, type ArchiveQueryInput } from "@/lib/archive"

/**
 * Native select for archive filters. Options are a handful of chips, not the
 * full card list, so this island stays small.
 */
export function ArchiveQuerySelect({
	id,
	label,
	name,
	value,
	query,
	children,
}: {
	id: string
	label: string
	name: "category" | "sort"
	value: string
	query: ArchiveQueryInput
	children: ReactNode
}) {
	const pathname = usePathname()
	const router = useRouter()

	return (
		<label className="grid gap-1.5" htmlFor={id}>
			<span className="text-muted-foreground text-xs font-medium">{label}</span>
			<span className="relative block">
				<select
					className="archive-select"
					id={id}
					onChange={(event) => {
						const nextValue = event.target.value
						const next: ArchiveQueryInput = { ...query, page: null }
						if (name === "category") next.category = nextValue
						else next.sort = nextValue
						startTransition(() => {
							router.replace(archiveSearchHref(pathname, next) as Route, {
								scroll: false,
							})
						})
					}}
					value={value}
				>
					{children}
				</select>
				<span aria-hidden="true" className="archive-select-caret" />
			</span>
		</label>
	)
}
