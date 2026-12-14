"use client"

import { useRef, useState, type FormEvent, type ReactNode } from "react"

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
	autoSubmit?: boolean
}

type QuoteFormComponent = (props: QuoteFormProps) => ReactNode

function snapshotForm(root: HTMLElement | null): QuoteFormDefaults {
	const form = root?.querySelector("form")
	const next: QuoteFormDefaults = {}
	if (!form) return next
	const data = new FormData(form)
	for (const [key, value] of data.entries()) {
		if (typeof value === "string" && value) {
			next[key as keyof QuoteFormDefaults] = value
		}
	}
	return next
}

/**
 * Server HTML of the quote form stays in the document while someone types.
 * The interactive module prefetches on first focus or tap, then mounts only
 * after submit so the caret and in-flight keystrokes are not dropped.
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
	const wrapRef = useRef<HTMLDivElement>(null)
	const moduleRef = useRef<QuoteFormComponent | null>(null)

	function prefetch() {
		if (moduleRef.current) return
		void import("@/components/quote-form")
			.then((mod) => {
				moduleRef.current = mod.QuoteForm
			})
			.catch(() => {
				/* Native POST still works. */
			})
	}

	function mount(Component: QuoteFormComponent) {
		setDefaults(snapshotForm(wrapRef.current))
		setForm(() => Component)
	}

	function onSubmit(event: FormEvent<HTMLDivElement>) {
		const form = event.target
		if (!(form instanceof HTMLFormElement)) return
		const Component = moduleRef.current
		if (Component) {
			event.preventDefault()
			mount(Component)
			return
		}
		event.preventDefault()
		void import("@/components/quote-form")
			.then((mod) => {
				moduleRef.current = mod.QuoteForm
				mount(mod.QuoteForm)
			})
			.catch(() => {
				form.submit()
			})
	}

	if (Form) {
		return (
			<Form
				autoSubmit
				defaults={defaults}
				initialError={initialError}
				towns={towns}
			/>
		)
	}

	return (
		<div
			onFocusCapture={prefetch}
			onPointerDownCapture={prefetch}
			onSubmit={onSubmit}
			ref={wrapRef}
		>
			{children}
		</div>
	)
}
