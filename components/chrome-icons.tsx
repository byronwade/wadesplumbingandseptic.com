import type { IconProps as PhosphorIconProps } from "@phosphor-icons/react"
import { createElement, type ReactElement } from "react"

import {
	List,
	MagnifyingGlass,
	type IconShape,
} from "@/components/chrome-icon-data"

/*
 * First-load client chrome (search + hamburger) must not import
 * components/icons.tsx. That barrel evaluates every duotone path and
 * shipped about 53 KB of unused SVG to every page.
 */
export type IconProps = Omit<PhosphorIconProps, "weight">

function duotone(
	shapes: readonly IconShape[],
): (props: IconProps) => ReactElement {
	const paths = shapes.map(([tag, attributes], index) =>
		createElement(tag, { key: index, ...attributes }),
	)

	function DuotoneIcon({
		alt,
		color = "currentColor",
		size = "1em",
		mirrored = false,
		children,
		...props
	}: IconProps) {
		return (
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width={size}
				height={size}
				fill={color}
				viewBox="0 0 256 256"
				transform={mirrored ? "scale(-1, 1)" : undefined}
				{...props}
			>
				{alt ? <title>{alt}</title> : null}
				{children}
				{paths}
			</svg>
		)
	}
	DuotoneIcon.displayName = "DuotoneChrome"
	return DuotoneIcon
}

export const Menu = duotone(List)
export const Search = duotone(MagnifyingGlass)
