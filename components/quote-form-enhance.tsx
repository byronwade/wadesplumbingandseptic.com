"use client"

import { useRef, useState, type ReactNode } from "react"

import type { QuoteTownOption } from "@/lib/quote-request"

type QuoteFormDefaults = Partial<
	Record<
		"name" | "phone" | "email" | "address" | "town" | "message" | "website",
		string
	>
>

type QuoteFormProps = {
	towns: QuoteTownOption[]
	initialError?: string | null
	initialReceived?: boolean
	defaults?: QuoteFormDefaults
}

type QuoteFormComponent = (props: QuoteFormProps) => ReactNode

/**
 * Server HTML of the quote form is already in the document. The interactive
 * module (validation, fetch, success state) downloads on first focus or tap
 * so /contact Lighthouse does not pay for it.
 */
export function QuoteFormEnhance({
	towns,
	initialError = null,
	children,
}: {
	towns: QuoteTownOption[]
	initialError?: string | null
	children: ReactNode
}) {
	const [Form, setForm] = useState<QuoteFormComponent | null>(null)
	const [defaults, setDefaults] = useState<QuoteFormDefaults | undefined>()
	const loading = useRef(false)
	const wrapRef = useRef<HTMLDivElement>(null)

	function load() {
		if (loading.current) return
		loading.current = true
		void import("@/components/quote-form")
			.then((mod) => {
				const form = wrapRef.current?.querySelector("form")
				const next: QuoteFormDefaults = {}
				if (form) {
					const data = new FormData(form)
					for (const [key, value] of data.entries()) {
						if (typeof value === "string" && value) {
							next[key as keyof QuoteFormDefaults] = value
						}
					}
				}
				setDefaults(next)
				setForm(() => mod.QuoteForm)
			})
			.catch(() => {
				loading.current = false
			})
	}

	if (Form) {
		return (
			<Form defaults={defaults} initialError={initialError} towns={towns} />
		)
	}

	return (
		<div onFocusCapture={load} onPointerDownCapture={load} ref={wrapRef}>
			{children}
		</div>
	)
}
