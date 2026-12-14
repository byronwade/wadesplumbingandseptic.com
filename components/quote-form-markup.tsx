import { CallButton } from "@/components/call-button"
import {
	EmailAddress,
	ProtectedContactLink,
} from "@/components/protected-contact"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import { freeQuoteCtaLabel } from "@/lib/public-facts"
import type { QuoteTownOption } from "@/lib/quote-request"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

const fieldClass =
	"field-input mt-2 block w-full disabled:cursor-not-allowed disabled:opacity-60"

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

/**
 * Native quote form HTML. Usable with no JavaScript (POST /api/quote). The
 * client QuoteForm reuses this markup after it hydrates on first interaction.
 */
export function QuoteFormMarkup({
	towns,
	initialError = null,
}: {
	towns: QuoteTownOption[]
	initialError?: string | null
}) {
	return (
		<form
			action="/api/quote"
			aria-busy={false}
			aria-label="Free quote request"
			className="border-border bg-card relative min-w-0 rounded-xl border p-5 shadow-[var(--shadow-panel)] sm:p-7"
			method="post"
			noValidate
		>
			<p aria-atomic="true" aria-live="polite" className="sr-only"></p>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -left-[10000px] h-px w-px overflow-hidden"
			>
				<label htmlFor="quote-website">Company website</label>
				<input
					autoComplete="off"
					id="quote-website"
					name="website"
					tabIndex={-1}
					type="text"
				/>
			</div>

			{initialError ? (
				<div
					className="border-destructive/40 bg-destructive/10 text-destructive mb-5 rounded-md border px-3 py-3 text-sm"
					role="alert"
					tabIndex={-1}
				>
					<p>{initialError}</p>
					<div className="text-foreground">
						<QuoteOtherWays />
					</div>
				</div>
			) : null}

			<div className="grid gap-5">
				<div>
					<label className="text-sm font-semibold" htmlFor="quote-name">
						Name
					</label>
					<input
						autoComplete="name"
						autoCapitalize="words"
						autoCorrect="off"
						aria-required="true"
						className={fieldClass}
						enterKeyHint="next"
						id="quote-name"
						maxLength={80}
						name="name"
						required
						spellCheck={false}
						type="text"
					/>
				</div>

				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div>
						<label className="text-sm font-semibold" htmlFor="quote-phone">
							Phone
						</label>
						<input
							autoComplete="tel"
							aria-describedby="quote-phone-hint"
							aria-required="true"
							className={fieldClass}
							enterKeyHint="next"
							id="quote-phone"
							inputMode="tel"
							maxLength={32}
							name="phone"
							required
							type="tel"
						/>
						<p
							className="text-muted-foreground mt-1.5 text-sm"
							id="quote-phone-hint"
						>
							We call this number during office hours.
						</p>
					</div>
					<div>
						<label className="text-sm font-semibold" htmlFor="quote-email">
							Email{" "}
							<span className="text-muted-foreground font-normal">
								(optional)
							</span>
						</label>
						<input
							autoComplete="email"
							className={fieldClass}
							enterKeyHint="next"
							id="quote-email"
							inputMode="email"
							maxLength={120}
							name="email"
							spellCheck={false}
							type="email"
						/>
					</div>
				</div>

				<div>
					<label className="text-sm font-semibold" htmlFor="quote-address">
						Street address{" "}
						<span className="text-muted-foreground font-normal">
							(optional)
						</span>
					</label>
					<input
						autoComplete="street-address"
						autoCapitalize="words"
						aria-describedby="quote-address-hint"
						className={fieldClass}
						enterKeyHint="next"
						id="quote-address"
						maxLength={120}
						name="address"
						spellCheck={false}
						type="text"
					/>
					<p
						className="text-muted-foreground mt-1.5 text-sm"
						id="quote-address-hint"
					>
						Helps us confirm we serve the property.
					</p>
				</div>

				<div>
					<label className="text-sm font-semibold" htmlFor="quote-town">
						Town{" "}
						<span className="text-muted-foreground font-normal">
							(optional)
						</span>
					</label>
					<select
						autoComplete="address-level2"
						className={fieldClass}
						defaultValue=""
						id="quote-town"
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
					<label className="text-sm font-semibold" htmlFor="quote-message">
						What is going on?
					</label>
					<textarea
						aria-describedby="quote-message-hint"
						aria-required="true"
						className={cn(fieldClass, "min-h-32 py-3")}
						enterKeyHint="send"
						id="quote-message"
						maxLength={1000}
						name="message"
						required
						rows={5}
					/>
					<p
						className="text-muted-foreground mt-1.5 text-sm"
						id="quote-message-hint"
					>
						A short note is enough: leak, backup, water heater, septic alarm, or
						a new system.
					</p>
				</div>
			</div>

			<div className="mt-6 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
				<button
					className={cn(
						buttonVariants({ size: "lg", wrap: true }),
						"w-full sm:w-auto",
					)}
					type="submit"
				>
					{freeQuoteCtaLabel}
				</button>
				<p className="text-muted-foreground text-sm leading-snug">
					Quotes are free. {siteConfig.pricing}
				</p>
			</div>
		</form>
	)
}
