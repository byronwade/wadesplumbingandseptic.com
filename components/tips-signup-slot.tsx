import { TipsSignupForm } from "@/components/tips-signup"
import { tipsSignupResultFromQuery } from "@/lib/tips-signup"
import { useSiteFlags } from "@/lib/use-site-flags"

/** Reads `?tips=` from the route search object. */
export function TipsSignupSlot({
	pathname,
	searchParams,
}: {
	pathname: string
	searchParams?: { tips?: string | string[] }
}) {
	const { tipsSignupReady } = useSiteFlags()
	if (!tipsSignupReady) return null
	return (
		<TipsSignupForm
			enabled
			initialResult={tipsSignupResultFromQuery(searchParams?.tips)}
			pathname={pathname}
		/>
	)
}
