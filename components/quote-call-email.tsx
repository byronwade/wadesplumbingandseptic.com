import { Clock, Mail } from "@/components/icons"

import { CallButton } from "@/components/call-button"
import {
	EmailAddress,
	ProtectedContactLink,
} from "@/components/protected-contact"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import { weekdayHoursPhrase } from "@/lib/public-facts"
import { cn } from "@/lib/utils"

/**
 * Contact-page stand-in for the quote form when production cannot send email.
 * Phone, email, and weekday hours only. No submit control.
 */
export function QuoteCallEmail() {
	return (
		<div className="store-form min-w-0 p-5 sm:p-7">
			<div className="grid gap-3">
				<ProtectedContactLink className="store-action" kind="phone">
					<span className="text-muted-foreground text-xs font-medium">
						Phone
					</span>
					<span className="text-foreground spec-nums text-[0.9375rem] font-semibold whitespace-nowrap">
						{contactInfo.phoneDisplay}
					</span>
				</ProtectedContactLink>
				<ProtectedContactLink className="store-action" kind="email">
					<span className="text-muted-foreground text-xs font-medium">
						Email
					</span>
					<span className="text-foreground text-[0.9375rem] font-semibold">
						<EmailAddress />
					</span>
				</ProtectedContactLink>
				<div className="store-action pointer-events-none">
					<span className="text-muted-foreground text-xs font-medium">
						Hours
					</span>
					<span className="text-foreground inline-flex items-start gap-2 text-[0.9375rem]">
						<Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
						{weekdayHoursPhrase()}
					</span>
				</div>
			</div>

			<div className="mt-6 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:flex-row sm:items-center">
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
					<Mail aria-hidden="true" className="size-4 shrink-0" />
					Email <EmailAddress />
				</ProtectedContactLink>
			</div>
		</div>
	)
}
