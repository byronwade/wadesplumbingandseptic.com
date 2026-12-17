import { Suspense } from "react"

import { TipsSignupForm } from "@/components/tips-signup"
import {
	tipsSignupResultFromQuery,
	tipsSignupStorageReady,
} from "@/lib/tips-signup"

async function TipsSignupFromSearch({
	pathname,
	searchParams,
}: {
	pathname: string
	searchParams: Promise<{ tips?: string | string[] }>
}) {
	const params = await searchParams
	return (
		<TipsSignupForm
			enabled
			initialResult={tipsSignupResultFromQuery(params.tips)}
			pathname={pathname}
		/>
	)
}

/** Reads `?tips=` outside the static shell so the hub still prerenders. */
export function TipsSignupSlot({
	pathname,
	searchParams,
}: {
	pathname: string
	searchParams?: Promise<{ tips?: string | string[] }>
}) {
	if (!tipsSignupStorageReady()) return null
	const form = <TipsSignupForm enabled pathname={pathname} />
	if (!searchParams) return form
	return (
		<Suspense fallback={form}>
			<TipsSignupFromSearch pathname={pathname} searchParams={searchParams} />
		</Suspense>
	)
}
