import type { ReactElement, ReactNode, SVGProps } from "react"

import { ICON_SPRITE_HREF, ICON_SPRITE_PREFIX } from "@/lib/icon-sprite-id"

/*
 * Shared <svg><use> mark. Path data lives in /icons.svg. Keep this module free
 * of icon-data.ts so client islands that import chrome-icons stay small.
 *
 * Namespace and fill attributes were ~50 bytes on every instance and duplicated
 * in the RSC payload. Fill comes from .sprite-icon; HTML5 SVG does not need a
 * namespace attribute.
 */

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
	alt?: string
	color?: string
	size?: string | number
	mirrored?: boolean
	children?: ReactNode
}

export type IconComponent = (props: IconProps) => ReactElement

export function SpriteIcon({
	name,
	alt,
	color,
	size = "1em",
	mirrored = false,
	children,
	className,
	style,
	...props
}: IconProps & { name: string }) {
	const href = `${ICON_SPRITE_HREF}#${ICON_SPRITE_PREFIX}${name}`
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 256 256"
			transform={mirrored ? "scale(-1, 1)" : undefined}
			className={className ? `sprite-icon ${className}` : "sprite-icon"}
			style={color ? { fill: color, ...style } : style}
			{...props}
		>
			{alt ? <title>{alt}</title> : null}
			{children}
			<use href={href} />
		</svg>
	)
}
