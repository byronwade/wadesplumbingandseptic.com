import { TipsSignupForm } from "@/components/tips-signup"
import {
	tipsSignupResultFromQuery,
	tipsSignupStorageReady,
} from "@/lib/tips-signup"

export async function TipsSignupSlot({
	pathname,
	searchParams,
}: {
	pathname: string
	searchParams?: Promise<{ tips?: string | string[] }>
}) {
	const params = searchParams ? await searchParams : {}
	return (
		<TipsSignupForm
			enabled={tipsSignupStorageReady()}
			initialResult={tipsSignupResultFromQuery(params.tips)}
			pathname={pathname}
		/>
	)
}
