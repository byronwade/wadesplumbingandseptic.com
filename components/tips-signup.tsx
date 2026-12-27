"use client"

import Link from "@/components/app-link"
import { useId, useState, type FormEvent } from "react"

import { buttonVariants } from "@/components/ui/button-variants"
import {
	TIPS_SIGNUP_EMAIL_MAX,
	TIPS_SIGNUP_HASH,
	TIPS_SIGNUP_PATH,
	parseTipsSignup,
	tipsSignupMessage,
	tipsSignupPrivacyNote,
	tipsSignupSuccessCopy,
	tipsSignupUnavailableCopy,
	type TipsSignupQueryResult,
} from "@/lib/tips-signup"
import { cn } from "@/lib/utils"

type FormStatus = "idle" | "submitting" | "success" | "error"

export function TipsSignupForm({
	enabled,
	pathname,
	initialResult = null,
}: {
	enabled: boolean
	pathname: string
	initialResult?: TipsSignupQueryResult | null
}) {
	const formId = useId()
	const honeyId = `${formId}-website`
	const emailId = `${formId}-email`
	const [status, setStatus] = useState<FormStatus>(
		initialResult === "saved" ? "success" : initialResult ? "error" : "idle",
	)
	const [error, setError] = useState(
		initialResult && initialResult !== "saved"
			? (tipsSignupMessage(initialResult) ?? "")
			: "",
	)

	if (!enabled) return null

	async function onSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const form = event.currentTarget
		const data = new FormData(form)
		const payload: Record<string, string> = {}
		for (const [key, value] of data.entries()) {
			if (typeof value === "string") payload[key] = value
		}

		const parsed = parseTipsSignup(payload)
		if (!parsed.ok) {
			setStatus("error")
			setError(parsed.error)
			return
		}

		setStatus("submitting")
		setError("")
		try {
			const response = await fetch(TIPS_SIGNUP_PATH, {
				method: "POST",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				body: JSON.stringify(payload),
			})
			const body = (await response.json()) as { ok?: boolean; error?: string }
			if (!response.ok || !body.ok) {
				setStatus("error")
				setError(body.error || tipsSignupUnavailableCopy)
				return
			}
			setStatus("success")
			form.reset()
		} catch {
			setStatus("error")
			setError(tipsSignupUnavailableCopy)
		}
	}

	return (
		<section
			aria-labelledby={`${formId}-heading`}
			className="tips-signup"
			id={TIPS_SIGNUP_HASH}
		>
			<div className="container-shell py-8 sm:py-10">
				<p className="spec-label">Expert Tips</p>
				<h2 className="type-title text-on-dark mt-3" id={`${formId}-heading`}>
					One plumbing tip a week
				</h2>
				<p className="text-on-dark-muted mt-3 max-w-2xl text-sm leading-relaxed">
					Enter your email for a weekly plumbing tip. {tipsSignupPrivacyNote}{" "}
					<Link
						prefetch={false}
						className="text-on-dark font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current"
						href="/privacy-policy"
					>
						Privacy policy
					</Link>
					.
				</p>
				<form
					action={TIPS_SIGNUP_PATH}
					className="relative mt-5 max-w-xl"
					method="post"
					noValidate
					onSubmit={onSubmit}
				>
					<input name="next" type="hidden" value={pathname} />
					<div
						aria-hidden="true"
						className="pointer-events-none absolute -left-[10000px] h-px w-px overflow-hidden"
					>
						<label htmlFor={honeyId}>Company website</label>
						<input
							autoComplete="off"
							id={honeyId}
							name="website"
							tabIndex={-1}
							type="text"
						/>
					</div>
					<div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end">
						<div className="min-w-0 flex-1">
							<label
								className="text-on-dark text-sm font-semibold"
								htmlFor={emailId}
							>
								Email
							</label>
							<input
								autoComplete="email"
								className="field-input mt-2 block w-full"
								id={emailId}
								inputMode="email"
								maxLength={TIPS_SIGNUP_EMAIL_MAX}
								name="email"
								required
								type="email"
							/>
						</div>
						<button
							className={cn(
								buttonVariants({ size: "lg" }),
								"w-full shrink-0 sm:w-auto",
							)}
							disabled={status === "submitting"}
							type="submit"
						>
							{status === "submitting" ? "Saving" : "Save my email"}
						</button>
					</div>
					{status === "success" ? (
						<p
							className="text-on-dark mt-3 text-sm font-semibold"
							role="status"
						>
							{tipsSignupSuccessCopy}
						</p>
					) : null}
					{status === "error" && error ? (
						<p className="text-destructive mt-3 text-sm" role="alert">
							{error}
						</p>
					) : null}
				</form>
			</div>
		</section>
	)
}
