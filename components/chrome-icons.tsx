import type { IconProps as PhosphorIconProps } from "@phosphor-icons/react"
import type { ReactElement } from "react"

import { ICON_SPRITE_HREF, ICON_SPRITE_PREFIX } from "@/lib/icon-sprite-id"

/*
 * First-load client chrome (search + hamburger) must not import
 * components/icons.tsx. That barrel evaluates every icon component. These
 * two marks still draw from /icons.svg (`#i-List`, `#i-MagnifyingGlass`).
 */
export type IconProps = Omit<PhosphorIconProps, "weight">

function sprite(
	name: "List" | "MagnifyingGlass",
): (props: IconProps) => ReactElement {
	const href = `${ICON_SPRITE_HREF}#${ICON_SPRITE_PREFIX}${name}`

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
				<use href={href} />
			</svg>
		)
	}
	DuotoneIcon.displayName = `DuotoneChrome(${name})`
	return DuotoneIcon
}

export const Menu = sprite("List")
export const Search = sprite("MagnifyingGlass")
