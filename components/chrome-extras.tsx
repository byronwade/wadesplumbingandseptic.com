"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

const Analytics = dynamic(
	() => import("@vercel/analytics/next").then((mod) => mod.Analytics),
	{ ssr: false },
)

/**
 * Defers Vercel Analytics until first input so it does not compete with
 * LCP / hydration on marketing pages.
 *
 * Only mount on Vercel: `/_vercel/insights/script.js` 404s elsewhere and
 * fails Lighthouse Best Practices (console errors / MIME refusals).
 */
export function ChromeExtras() {
	const [ready, setReady] = useState(false)
	const onVercel = Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV)

	useEffect(() => {
		if (!onVercel) return

		const load = () => setReady(true)
		if (navigator.userActivation?.hasBeenActive) {
			load()
			return
		}
		const events = ["pointerdown", "keydown", "touchstart", "click"] as const
		for (const event of events) {
			window.addEventListener(event, load, { once: true, passive: true })
		}
		return () => {
			for (const event of events) {
				window.removeEventListener(event, load)
			}
		}
	}, [onVercel])

	if (!onVercel || !ready) return null
	return <Analytics />
}
