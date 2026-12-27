import { TipsSignupForm } from "@/components/tips-signup"
import {
	tipsSignupResultFromQuery,
	tipsSignupStorageReady,
} from "@/lib/tips-signup"

/** Reads `?tips=` from the route search object. */
export function TipsSignupSlot({
	pathname,
	searchParams,
}: {
	pathname: string
	searchParams?: { tips?: string | string[] }
}) {
	if (!tipsSignupStorageReady()) return null
	return (
		<TipsSignupForm
			enabled
			initialResult={tipsSignupResultFromQuery(searchParams?.tips)}
			pathname={pathname}
		/>
	)
}
