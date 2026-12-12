import type { IconProps as PhosphorIconProps } from "@phosphor-icons/react"
import type { ReactElement } from "react"

import { ICON_SPRITE_HREF, ICON_SPRITE_PREFIX } from "@/lib/icon-sprite-id"

/*
 * One icon vocabulary for the whole site: Phosphor, duotone.
 *
 * Path data lives once in /icons.svg. Each instance is a <use> so HTML
 * and the RSC payload do not repeat every path. The <svg> still matches
 * Phosphor's attributes (viewBox, 1em size, currentColor fill).
 *
 * Do not import components/icon-data.ts from this barrel: client islands
 * (call button, header) would ship every path again as JavaScript.
 */

export type IconProps = Omit<PhosphorIconProps, "weight">
export type IconComponent = (props: IconProps) => ReactElement

function duotone(name: string): IconComponent {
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
	DuotoneIcon.displayName = `Duotone(${name})`
	return DuotoneIcon
}

export const ArrowLeft = duotone("ArrowLeft")
export const ArrowRight = duotone("ArrowRight")
export const ArrowUpRight = duotone("ArrowUpRight")
export const BookOpen = duotone("BookOpen")
export const Briefcase = duotone("Briefcase")
export const Check = duotone("Check")
export const Clock = duotone("Clock")
export const Eye = duotone("Eye")
export const FileText = duotone("FileText")
export const Fire = duotone("Fire")
export const Handshake = duotone("Handshake")
export const HardHat = duotone("HardHat")
export const Pipe = duotone("Pipe")
export const PipeWrench = duotone("PipeWrench")
export const Quotes = duotone("Quotes")
export const Gauge = duotone("Gauge")
export const Hash = duotone("Hash")
export const IdentificationCard = duotone("IdentificationCard")
export const MapPin = duotone("MapPin")
export const Minus = duotone("Minus")
export const Phone = duotone("Phone")
export const Plus = duotone("Plus")
export const ShieldCheck = duotone("ShieldCheck")
export const Siren = duotone("Siren")
export const Star = duotone("Star")
export const Users = duotone("Users")
export const Wallet = duotone("Wallet")
export const Wrench = duotone("Wrench")
export const X = duotone("X")

/* Mapped to the closest Phosphor concept, keeping the call-site name. */
export const BadgeCheck = duotone("SealCheck")
export const Building2 = duotone("Buildings")
export const CalendarDays = duotone("CalendarDots")
export const ChevronDown = duotone("CaretDown")
export const ChevronRight = duotone("CaretRight")
export const CircleHelp = duotone("Question")
export const CornerDownLeft = duotone("ArrowElbowDownLeft")
export const Droplets = duotone("Drop")
export const Home = duotone("House")
export const Loader2 = duotone("CircleNotch")
export const Locate = duotone("Crosshair")
export const Mail = duotone("Envelope")
export const Maximize = duotone("CornersOut")
export const MapPinned = duotone("MapTrifold")
export const Menu = duotone("List")
export const RotateCcw = duotone("ArrowCounterClockwise")
export const Search = duotone("MagnifyingGlass")
export const Sparkles = duotone("Sparkle")
