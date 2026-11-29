const MARK_SRC = "/images/brand/wades-mark-sm.webp"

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
	return (
		// Local files skip `/_next/image` (that route 404s here). next/image
		// still ships a client runtime, so the 44px mark stays a native img.
		// eslint-disable-next-line @next/next/no-img-element
		<img
			alt="Wade's Plumbing & Septic logo"
			className={className}
			decoding="async"
			fetchPriority={fetchPriority}
			height={size}
			loading={loading}
			src={MARK_SRC}
			width={size}
		/>
	)
}
