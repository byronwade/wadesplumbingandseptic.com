import { BrandMark } from "@/components/brand-mark"
import { CallButton } from "@/components/call-button"
import { Mail } from "@/components/icons"
import {
	ProtectedContactLink,
	ProtectedEmailText,
	ProtectedPhoneText,
} from "@/components/protected-contact"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import { cn } from "@/lib/utils"

/**
 * Contact-page card only. Call is the primary action; save-contact is a quiet
 * text link so it does not compete with dialing.
 */
export function VirtualBusinessCard({
	tone = "light",
	className,
	id = "virtual-business-card",
}: {
	tone?: "light" | "dark"
	className?: string
	id?: string
}) {
	const dark = tone === "dark"

	return (
		<section
			aria-labelledby={`${id}-title`}
			className={cn(
				"min-w-0 overflow-hidden [overflow-wrap:anywhere]",
				dark
					? "bg-dark-0 rounded-xl shadow-[var(--hairline-all)]"
					: "border-border bg-card rounded-xl border shadow-[var(--shadow-panel)]",
				className,
			)}
			id={id}
		>
			<div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-stretch">
				<div className="flex min-w-0 flex-1 flex-col gap-5 p-5 px-[min(1.25rem,20px,max(12px,100vw_-_18rem))] sm:basis-64 sm:gap-6 sm:p-7 sm:px-[min(1.75rem,32px)]">
					<div className="flex flex-wrap items-center gap-3.5">
						<BrandMark
							className="size-12 shrink-0 rounded-md sm:size-14"
							size={56}
						/>
						<div className="min-w-0 flex-1 basis-32">
							<p
								className={cn(
									"text-xs font-medium",
									dark ? "text-primary-bright" : "text-primary",
								)}
							>
								Contact card
							</p>
							<h2
								className={cn(
									"font-display mt-1 text-[1.2rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[1.35rem]",
									dark ? "text-on-dark" : "text-foreground",
								)}
								id={`${id}-title`}
							>
								{contactInfo.displayName}
							</h2>
							<p
								className={cn(
									"spec-nums mt-1 text-xs",
									dark ? "text-on-dark-muted" : "text-muted-foreground",
								)}
							>
								CSLB #{contactInfo.licenseNumber}
							</p>
						</div>
					</div>

					<div
						className={cn(
							"grid gap-4 border-y py-4",
							dark ? "border-white/10" : "border-border",
						)}
					>
						<div>
							<p
								className={cn(
									"text-xs",
									dark ? "text-on-dark-subtle" : "text-muted-foreground",
								)}
							>
								Phone
							</p>
							<ProtectedPhoneText
								className={cn(
									"mt-1 inline-flex min-h-11 items-center text-xl font-semibold tracking-[-0.02em] transition-colors sm:text-2xl",
									dark
										? "hover:text-primary-bright text-on-dark"
										: "text-foreground hover:text-primary",
								)}
							/>
						</div>
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6">
							<div className="min-w-0">
								<p
									className={cn(
										"text-xs",
										dark ? "text-on-dark-subtle" : "text-muted-foreground",
									)}
								>
									Email
								</p>
								<ProtectedEmailText
									className={cn(
										"mt-1 block text-sm font-semibold [overflow-wrap:anywhere] transition-colors sm:text-base",
										dark
											? "hover:text-primary-bright text-on-dark"
											: "text-foreground hover:text-primary",
									)}
								/>
							</div>
							<div className="min-w-0">
								<p
									className={cn(
										"text-xs",
										dark ? "text-on-dark-subtle" : "text-muted-foreground",
									)}
								>
									Office & hours
								</p>
								<p
									className={cn(
										"mt-1 text-sm leading-snug font-semibold sm:text-base",
										dark ? "text-on-dark" : "text-foreground",
									)}
								>
									{contactInfo.address.display}
								</p>
								<p
									className={cn(
										"mt-1 text-sm",
										dark ? "text-on-dark-muted" : "text-muted-foreground",
									)}
								>
									{contactInfo.hours}
								</p>
							</div>
						</div>
					</div>

					<div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 sm:hidden">
						<CallButton
							className="w-full"
							desktopLabel={`Call ${contactInfo.phoneDisplay}`}
							prefer="dial"
							size="lg"
						/>
						<ProtectedContactLink
							ariaLabel={`Email us at ${contactInfo.email}`}
							className={cn(
								buttonVariants({ variant: "outline", size: "lg", wrap: true }),
								"w-full",
								dark ? "text-on-dark border-white/20" : undefined,
							)}
							kind="email"
						>
							<Mail aria-hidden="true" />
							Email us
						</ProtectedContactLink>
						<ProtectedContactLink
							className={cn(
								buttonVariants({ size: "sm", variant: "ghost" }),
								"min-h-11 w-full justify-center text-sm font-semibold underline-offset-2 hover:underline",
								dark
									? "text-on-dark-muted hover:text-on-dark"
									: "text-muted-foreground hover:text-foreground",
							)}
							kind="vcard"
						>
							Save to contacts
						</ProtectedContactLink>
					</div>
				</div>

				<div
					className={cn(
						"hidden max-w-full min-w-0 shrink-0 flex-col justify-center gap-3 border-t p-5 sm:flex sm:w-64 sm:border-t-0 sm:border-l sm:p-7",
						dark ? "border-white/10" : "border-border",
					)}
				>
					<p
						className={cn(
							"text-sm leading-relaxed",
							dark ? "text-on-dark-muted" : "text-muted-foreground",
						)}
					>
						Call during office hours or email anytime. You can also save this
						card if you want the number handy later.
					</p>
					<CallButton
						className="w-full px-4"
						desktopLabel={`Call ${contactInfo.phoneDisplay}`}
						prefer="dial"
						size="lg"
					/>
					<ProtectedContactLink
						ariaLabel={`Email us at ${contactInfo.email}`}
						className={cn(
							buttonVariants({ variant: "outline", size: "lg", wrap: true }),
							"w-full px-4",
							dark ? "text-on-dark border-white/20" : undefined,
						)}
						kind="email"
					>
						<Mail aria-hidden="true" />
						Email us
					</ProtectedContactLink>
					<ProtectedContactLink
						className={cn(
							buttonVariants({ size: "sm", variant: "ghost" }),
							"min-h-11 w-full justify-center text-sm font-semibold underline-offset-2 hover:underline",
							dark
								? "text-on-dark-muted hover:text-on-dark"
								: "text-muted-foreground hover:text-foreground",
						)}
						kind="vcard"
					>
						Save to contacts
					</ProtectedContactLink>
				</div>
			</div>
		</section>
	)
}
