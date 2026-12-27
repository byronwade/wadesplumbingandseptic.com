"use client"

import { lazy, Suspense, type ComponentType, type ReactNode } from "react"

type Loader<T> = () => Promise<{ default: T } | T>

/**
 * Client-only lazy wrapper. Replaces `next/lazyOnClient(..., { ssr: false })`
 * so MapLibre, the command menu, and YouTube facades stay out of the
 * first JS payload.
 */
export function lazyOnClient<Props extends object>(
	loader: Loader<ComponentType<Props>>,
	fallback: ReactNode = null,
) {
	const Lazy = lazy(async () => {
		const mod = await loader()
		if (mod && typeof mod === "object" && "default" in mod) {
			return { default: (mod as { default: ComponentType<Props> }).default }
		}
		return { default: mod as ComponentType<Props> }
	})

	return function ClientOnly(props: Props) {
		return (
			<Suspense fallback={fallback}>
				<Lazy {...props} />
			</Suspense>
		)
	}
}
