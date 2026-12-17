import { TipsSignupForm } from "@/components/tips-signup"
import { tipsSignupStorageReady } from "@/lib/tips-signup"

export function TipsSignupSlot() {
	return <TipsSignupForm enabled={tipsSignupStorageReady()} />
}
