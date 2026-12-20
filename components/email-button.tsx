import { Mail } from "@/components/icons"

import { ProtectedContactLink } from "@/components/protected-contact"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import { cn } from "@/lib/utils"

type ButtonSize = "default" | "sm" | "lg" | "xl" | "icon"

/**
 * Primary email CTA on the contact hero and quote fallback. Always mailto.
 */
export function EmailButton({
	className,
	size = "xl",
	variant = "outline",
	showIcon = true,
	wrap = true,
	label = "Email us",
}: {
	className?: string
	size?: ButtonSize
	variant?: "default" | "secondary" | "inverse" | "outline" | "ghost"
	showIcon?: boolean
	wrap?: boolean
	label?: string
}) {
	return (
		<ProtectedContactLink
			ariaLabel={`Email ${contactInfo.email}`}
			className={cn(buttonVariants({ size, variant, wrap }), className)}
			kind="email"
		>
			{showIcon ? <Mail aria-hidden="true" className="shrink-0" /> : null}
			<span className="min-w-0">{label}</span>
		</ProtectedContactLink>
	)
}
