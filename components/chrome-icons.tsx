import type { ReactElement } from "react"

import { SpriteIcon, type IconProps } from "@/components/sprite-icon"

/*
 * First-load client chrome (search + hamburger) must not import
 * components/icons.tsx. That barrel evaluates every icon component. These
 * two marks still draw from /icons.svg (`#i-List`, `#i-MagnifyingGlass`).
 */

export type { IconProps }

function sprite(
	name: "List" | "MagnifyingGlass",
): (props: IconProps) => ReactElement {
	function DuotoneIcon(props: IconProps) {
		return <SpriteIcon name={name} {...props} />
	}
	DuotoneIcon.displayName = `DuotoneChrome(${name})`
	return DuotoneIcon
}

export const Menu = sprite("List")
export const Search = sprite("MagnifyingGlass")
