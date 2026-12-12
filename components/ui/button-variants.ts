import { cva, type VariantProps } from "class-variance-authority"

/**
 * Short class names; the long Tailwind strings live once in globals.css
 * (`.btn`, `.btn-primary`, …). Wrapping Call buttons still emit the
 * enlarged-text padding utilities so the number stays on one line.
 */
export const buttonVariants = cva("btn", {
	variants: {
		variant: {
			/** The commit. Copper, the one accent, with a 1px rim and a short lift. */
			default: "btn-primary",
			/** A quiet sheet-colored control with a rim. */
			secondary: "btn-secondary",
			outline: "btn-outline",
			ghost: "btn-ghost",
			link: "btn-link",
			/**
			 * Secondary action on the black chrome. A rimmed ghost: the rim
			 * follows the radius so the control can be found, with no fill.
			 */
			inverse: "btn-inverse",
		},
		size: {
			default: "btn-md",
			sm: "btn-sm",
			lg: "btn-lg",
			xl: "btn-xl",
			icon: "btn-icon",
		},
		/**
		 * Let the label wrap instead of overflowing or being cut off in narrow
		 * columns and with enlarged text. Each size's height becomes a floor.
		 */
		wrap: {
			true: "btn-wrap",
			false: "",
		},
	},
	compoundVariants: [
		{ wrap: true, size: "default", class: "min-h-11" },
		{ wrap: true, size: "sm", class: "min-h-9" },
		// Keep enlarged padding from leaving only a few letters per line. The
		// `100vw - 18rem` term only wins when the screen is under about 20rem
		// wide (enlarged text on a phone), leaving room for the phone number
		// on one line. At normal text size it is inactive from 316px up.
		{
			wrap: true,
			size: "lg",
			class: "min-h-12 px-[min(1.5rem,32px,max(0.5rem,100vw_-_18rem))]",
		},
		{
			wrap: true,
			size: "xl",
			class: "min-h-14 px-[min(1.75rem,32px,max(0.5rem,100vw_-_18rem))]",
		},
	],
	defaultVariants: {
		variant: "default",
		size: "default",
		wrap: false,
	},
})

export type ButtonVariantProps = VariantProps<typeof buttonVariants>
