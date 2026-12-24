import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

const MARK_SRC = "/images/brand/wades-mark.webp"
const MARK_SM_SRC = "/images/brand/wades-mark-sm.webp"

export function BrandMark({
	className,
	size,
	fetchPriority = "low",
	loading = "lazy",
}: {
	className?: string
	size: number
	fetchPriority?: "high" | "low" | "auto"
	loading?: "eager" | "lazy"
}) {
	const src = size >= 64 ? MARK_SRC : MARK_SM_SRC

	return (
		<span className={cn("brand-mark-frame", className)}>
			{/* Local files skip `/_next/image` (that route 404s here). next/image
			    still ships a client runtime, so the mark stays a native img. */}
			{/* eslint-disable-next-line @next/next/no-img-element */}
			<img
				alt="Wade's Plumbing & Septic logo"
				decoding="async"
				fetchPriority={fetchPriority}
				height={size}
				loading={loading}
				src={src}
				width={size}
			/>
		</span>
	)
}

export function BrandLockup({
	className,
	wordmarkClassName,
	size = 44,
	fetchPriority = "low",
	loading = "lazy",
	tagline = false,
}: {
	className?: string
	wordmarkClassName?: string
	size?: number
	fetchPriority?: "high" | "low" | "auto"
	loading?: "eager" | "lazy"
	tagline?: boolean
}) {
	const markClass =
		size >= 64
			? "size-16 shrink-0"
			: size >= 48
				? "size-12 shrink-0"
				: "size-10 shrink-0 sm:size-11"

	return (
		<span
			className={cn("flex min-w-0 items-center gap-2.5 sm:gap-3", className)}
		>
			<BrandMark
				className={markClass}
				fetchPriority={fetchPriority}
				loading={loading}
				size={size}
			/>
			<span className={cn("min-w-0 leading-none", wordmarkClassName)}>
				<span className="font-display text-on-dark block text-[0.9375rem] leading-tight font-semibold tracking-[-0.03em] sm:text-lg">
					Wade&apos;s Plumbing
				</span>
				<span className="text-primary-bright mt-1 block text-xs leading-none font-medium">
					&amp; Septic
				</span>
				{tagline ? (
					<span className="text-on-dark-subtle mt-1.5 block text-[0.6875rem] leading-snug font-normal tracking-normal">
						{siteConfig.brandPromise}
					</span>
				) : null}
			</span>
		</span>
	)
}
