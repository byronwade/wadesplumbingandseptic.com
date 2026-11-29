import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

import {
	buttonVariants,
	type ButtonVariantProps,
} from "@/components/ui/button-variants"
import { cn } from "@/lib/utils"

export { buttonVariants } from "@/components/ui/button-variants"

export type ButtonProps = React.ComponentProps<"button"> &
	ButtonVariantProps & {
		asChild?: boolean
	}

export function Button({
	className,
	variant,
	size,
	wrap,
	asChild = false,
	...props
}: ButtonProps) {
	const Comp = asChild ? Slot : "button"

	return (
		<Comp
			className={cn(buttonVariants({ variant, size, wrap, className }))}
			{...props}
		/>
	)
}
