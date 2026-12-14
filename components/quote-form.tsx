"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"

import { CallButton } from "@/components/call-button"
import { GoogleReviewButton } from "@/components/google-reviews"
import { Check, CircleHelp, Loader2 } from "@/components/icons"
import {
	EmailAddress,
	ProtectedContactLink,
} from "@/components/protected-contact"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import { QUOTE_FORM_LEAD_EVENT, sendGaLeadEvent } from "@/lib/ga-lead-events"
import { freeQuoteCtaLabel } from "@/lib/public-facts"
import {
	parseQuoteRequest,
	quoteSuccessCopy,
	quoteUnavailableCopy,
	type QuoteField,
	type QuoteTownOption,
} from "@/lib/quote-request"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

type FormStatus = "idle" | "submitting" | "success" | "error"

const fieldClass =
	"field-input mt-2 block w-full disabled:cursor-not-allowed disabled:opacity-60"

function fieldFromForm(form: HTMLFormElement): Record<string, string> {
	const data = new FormData(form)
	const payload: Record<string, string> = {}
	for (const [key, value] of data.entries()) {
		if (typeof value === "string") payload[key] = value
	}
	return payload
}

function QuoteOtherWays() {
	return (
		<div className="mt-4 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:flex-row sm:items-center">
			<CallButton
				className="w-full sm:w-auto"
				desktopLabel={`Call ${contactInfo.phoneDisplay}`}
				size="lg"
			/>
			<ProtectedContactLink
				className={cn(
					buttonVariants({ variant: "outline", size: "lg", wrap: true }),
					"w-full sm:w-auto",
				)}
				kind="email"
			>
				Email <EmailAddress />
			</ProtectedContactLink>
		</div>
	)
}

export function QuoteForm({
	towns,
	initialError = null,
	initialReceived = false,
	defaults,
	autoSubmit = false,
}: {
	towns: QuoteTownOption[]
	initialError?: string | null
	initialReceived?: boolean
	defaults?: Partial<Record<QuoteField | "website", string>>
	autoSubmit?: boolean
}) {
	const formId = useId()
	const formRef = useRef<HTMLFormElement>(null)
	const didAutoSubmit = useRef(false)
	const successRef = useRef<HTMLHeadingElement>(null)
	const alertRef = useRef<HTMLDivElement>(null)
	const nameRef = useRef<HTMLInputElement>(null)
	const phoneRef = useRef<HTMLInputElement>(null)
	const emailRef = useRef<HTMLInputElement>(null)
	const addressRef = useRef<HTMLInputElement>(null)
	const messageRef = useRef<HTMLTextAreaElement>(null)
	const [status, setStatus] = useState<FormStatus>(
		initialReceived ? "success" : "idle",
	)
	const [errors, setErrors] = useState<Partial<Record<QuoteField, string>>>({})
	const [formError, setFormError] = useState<string | null>(initialError)

	const nameId = `${formId}-name`
	const phoneId = `${formId}-phone`
	const emailId = `${formId}-email`
	const addressId = `${formId}-address`
	const townId = `${formId}-town`
	const messageId = `${formId}-message`
	const honeyId = `${formId}-website`
	const sending = status === "submitting"

	function describedBy(id: string, field: QuoteField, hintId?: string) {
		if (errors[field]) return `${id}-error`
		return hintId
	}

	function clearFieldError(field: QuoteField) {
		setErrors((current) => {
			if (!current[field]) return current
			const next = { ...current }
			delete next[field]
			return next
		})
	}

	useEffect(() => {
		if (status === "success") successRef.current?.focus()
		if (status === "error") alertRef.current?.focus()
	}, [status])

	useEffect(() => {
		if (initialError) alertRef.current?.focus()
	}, [initialError])

	useEffect(() => {
		if (!autoSubmit || didAutoSubmit.current) return
		didAutoSubmit.current = true
		formRef.current?.requestSubmit()
	}, [autoSubmit])

	function focusFirstError(nextErrors: Partial<Record<QuoteField, string>>) {
		queueMicrotask(() => {
			if (nextErrors.name) nameRef.current?.focus()
			else if (nextErrors.phone) phoneRef.current?.focus()
			else if (nextErrors.email) emailRef.current?.focus()
			else if (nextErrors.address) addressRef.current?.focus()
			else if (nextErrors.message) messageRef.current?.focus()
			else alertRef.current?.focus()
		})
	}

	async function onSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (status === "submitting") return

		const payload = fieldFromForm(event.currentTarget)
		const parsed = parseQuoteRequest(payload, towns)
		if (!parsed.ok) {
			setStatus("idle")
			setErrors(parsed.errors)
			setFormError("Please fix the highlighted fields and try again.")
			focusFirstError(parsed.errors)
			return
		}

		setErrors({})
		setFormError(null)
		setStatus("submitting")

		try {
			const response = await fetch("/api/quote", {
				method: "POST",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				body: JSON.stringify(payload),
			})
			const body: unknown = await response.json().catch(() => null)
			const payloadBody =
				body && typeof body === "object"
					? (body as Record<string, unknown>)
					: {}

			if (response.status === 400 && payloadBody.errors) {
				const nextErrors = payloadBody.errors as Partial<
					Record<QuoteField, string>
				>
				setErrors(nextErrors)
				setFormError("Please fix the highlighted fields and try again.")
				setStatus("idle")
				focusFirstError(nextErrors)
				return
			}

			if (!response.ok) {
				setFormError(
					typeof payloadBody.error === "string"
						? payloadBody.error
						: quoteUnavailableCopy,
				)
				setStatus("error")
				return
			}

			setStatus("success")
			sendGaLeadEvent(QUOTE_FORM_LEAD_EVENT)
		} catch {
			setFormError(quoteUnavailableCopy)
			setStatus("error")
		}
	}

	if (status === "success") {
		return (
			<div
				className="border-border bg-card rounded-xl border p-5 shadow-[var(--shadow-panel)] sm:p-7"
				role="status"
			>
				<p className="text-primary flex items-center gap-2 text-xs font-medium">
					<span className="bg-primary/15 text-primary grid size-8 place-items-center rounded-full">
						<Check aria-hidden="true" className="size-4" />
					</span>
					Request received
				</p>
				<h3 className="type-subtitle mt-3" ref={successRef} tabIndex={-1}>
					{quoteSuccessCopy.title}
				</h3>
				<p className="text-muted-foreground mt-3 text-[0.9375rem] leading-relaxed">
					{quoteSuccessCopy.body}
				</p>
				<div className="mt-6">
					<CallButton
						className="w-full sm:w-auto"
						desktopLabel={`Call ${contactInfo.phoneDisplay}`}
						size="lg"
					/>
				</div>
				<p className="text-muted-foreground mt-6 text-[0.9375rem] leading-relaxed">
					If we recently finished work at your home, you can leave us a Google
					review.
				</p>
				<div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
					<GoogleReviewButton />
					<a
						className="text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2"
						href={siteConfig.googleBusinessUrl}
					>
						Read reviews on Google
					</a>
				</div>
			</div>
		)
	}

	return (
		<form
			action="/api/quote"
			aria-busy={sending}
			aria-label="Free quote request"
			className="border-border bg-card relative min-w-0 rounded-xl border p-5 shadow-[var(--shadow-panel)] sm:p-7"
			method="post"
			noValidate
			onSubmit={onSubmit}
			ref={formRef}
		>
			<p aria-atomic="true" aria-live="polite" className="sr-only">
				{sending ? "Sending your quote request." : ""}
			</p>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -left-[10000px] h-px w-px overflow-hidden"
			>
				<label htmlFor={honeyId}>Company website</label>
				<input
					autoComplete="off"
					defaultValue={defaults?.website}
					id={honeyId}
					name="website"
					tabIndex={-1}
					type="text"
				/>
			</div>

			{formError ? (
				<div
					className="border-destructive/40 bg-destructive/10 text-destructive mb-5 rounded-md border px-3 py-3 text-sm"
					ref={alertRef}
					role="alert"
					tabIndex={-1}
				>
					<p className="flex gap-2">
						<CircleHelp aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
						<span>{formError}</span>
					</p>
					{(status === "error" || initialError) && (
						<div className="text-foreground">
							<QuoteOtherWays />
						</div>
					)}
				</div>
			) : null}

			<div className="grid gap-5">
				<div>
					<label className="text-sm font-semibold" htmlFor={nameId}>
						Name
					</label>
					<input
						autoComplete="name"
						autoCapitalize="words"
						autoCorrect="off"
						aria-describedby={describedBy(nameId, "name")}
						aria-invalid={errors.name ? true : undefined}
						aria-required="true"
						className={fieldClass}
						defaultValue={defaults?.name}
						disabled={sending}
						enterKeyHint="next"
						id={nameId}
						maxLength={80}
						name="name"
						onChange={() => clearFieldError("name")}
						ref={nameRef}
						required
						spellCheck={false}
						type="text"
					/>
					{errors.name ? (
						<p
							className="text-destructive mt-1.5 text-sm"
							id={`${nameId}-error`}
							role="alert"
						>
							{errors.name}
						</p>
					) : null}
				</div>

				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div>
						<label className="text-sm font-semibold" htmlFor={phoneId}>
							Phone
						</label>
						<input
							autoComplete="tel"
							aria-describedby={describedBy(
								phoneId,
								"phone",
								`${phoneId}-hint`,
							)}
							aria-invalid={errors.phone ? true : undefined}
							aria-required="true"
							className={fieldClass}
							defaultValue={defaults?.phone}
							disabled={sending}
							enterKeyHint="next"
							id={phoneId}
							inputMode="tel"
							maxLength={32}
							name="phone"
							onChange={() => clearFieldError("phone")}
							ref={phoneRef}
							required
							type="tel"
						/>
						{errors.phone ? (
							<p
								className="text-destructive mt-1.5 text-sm"
								id={`${phoneId}-error`}
								role="alert"
							>
								{errors.phone}
							</p>
						) : (
							<p
								className="text-muted-foreground mt-1.5 text-sm"
								id={`${phoneId}-hint`}
							>
								We call this number during office hours.
							</p>
						)}
					</div>
					<div>
						<label className="text-sm font-semibold" htmlFor={emailId}>
							Email{" "}
							<span className="text-muted-foreground font-normal">
								(optional)
							</span>
						</label>
						<input
							autoComplete="email"
							aria-describedby={describedBy(emailId, "email")}
							aria-invalid={errors.email ? true : undefined}
							className={fieldClass}
							defaultValue={defaults?.email}
							disabled={sending}
							enterKeyHint="next"
							id={emailId}
							inputMode="email"
							maxLength={120}
							name="email"
							onChange={() => clearFieldError("email")}
							ref={emailRef}
							spellCheck={false}
							type="email"
						/>
						{errors.email ? (
							<p
								className="text-destructive mt-1.5 text-sm"
								id={`${emailId}-error`}
								role="alert"
							>
								{errors.email}
							</p>
						) : null}
					</div>
				</div>

				<div>
					<label className="text-sm font-semibold" htmlFor={addressId}>
						Street address{" "}
						<span className="text-muted-foreground font-normal">
							(optional)
						</span>
					</label>
					<input
						autoComplete="street-address"
						autoCapitalize="words"
						aria-describedby={describedBy(
							addressId,
							"address",
							`${addressId}-hint`,
						)}
						aria-invalid={errors.address ? true : undefined}
						className={fieldClass}
						defaultValue={defaults?.address}
						disabled={sending}
						enterKeyHint="next"
						id={addressId}
						maxLength={120}
						name="address"
						onChange={() => clearFieldError("address")}
						ref={addressRef}
						spellCheck={false}
						type="text"
					/>
					{errors.address ? (
						<p
							className="text-destructive mt-1.5 text-sm"
							id={`${addressId}-error`}
							role="alert"
						>
							{errors.address}
						</p>
					) : (
						<p
							className="text-muted-foreground mt-1.5 text-sm"
							id={`${addressId}-hint`}
						>
							Helps us confirm we serve the property.
						</p>
					)}
				</div>

				<div>
					<label className="text-sm font-semibold" htmlFor={townId}>
						Town{" "}
						<span className="text-muted-foreground font-normal">
							(optional)
						</span>
					</label>
					<select
						autoComplete="address-level2"
						className={fieldClass}
						defaultValue={defaults?.town ?? ""}
						disabled={sending}
						id={townId}
						name="town"
					>
						<option value="">Choose a town</option>
						{towns.map((town) => (
							<option key={town.slug} value={town.slug}>
								{town.name}
							</option>
						))}
					</select>
				</div>

				<div>
					<label className="text-sm font-semibold" htmlFor={messageId}>
						What is going on?
					</label>
					<textarea
						aria-describedby={describedBy(
							messageId,
							"message",
							`${messageId}-hint`,
						)}
						aria-invalid={errors.message ? true : undefined}
						aria-required="true"
						className={cn(fieldClass, "min-h-32 py-3")}
						defaultValue={defaults?.message}
						disabled={sending}
						enterKeyHint="send"
						id={messageId}
						maxLength={1000}
						name="message"
						onChange={() => clearFieldError("message")}
						ref={messageRef}
						required
						rows={5}
					/>
					{errors.message ? (
						<p
							className="text-destructive mt-1.5 text-sm"
							id={`${messageId}-error`}
							role="alert"
						>
							{errors.message}
						</p>
					) : (
						<p
							className="text-muted-foreground mt-1.5 text-sm"
							id={`${messageId}-hint`}
						>
							A short note is enough: leak, backup, water heater, septic alarm,
							or a new system.
						</p>
					)}
				</div>
			</div>

			<div className="mt-6 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
				<button
					className={cn(
						buttonVariants({ size: "lg", wrap: true }),
						"w-full sm:w-auto",
					)}
					disabled={sending}
					type="submit"
				>
					{status === "submitting" ? (
						<>
							<Loader2 aria-hidden="true" className="animate-spin" />
							Sending
						</>
					) : (
						freeQuoteCtaLabel
					)}
				</button>
				<p className="text-muted-foreground text-sm leading-snug">
					Quotes are free. {siteConfig.pricing}
				</p>
			</div>
		</form>
	)
}
