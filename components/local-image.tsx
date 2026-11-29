import { cardImageSrc, pictureSources } from "@/lib/responsive-image"
import { cn } from "@/lib/utils"

/**
 * Local photos skip `/_next/image` (that route 404s on this host). Picture
 * sources pick the 640/828px WebP/AVIF siblings so a phone-width box does
 * not download the original. `next/image` is a client runtime even when
 * unoptimized, so chrome and below-fold photos use this instead.
 */
export function LocalImage({
	src,
	alt,
	className,
	fill = false,
	width,
	height,
	loading = "lazy",
	fetchPriority = "low",
	decoding = "async",
	preferNarrow = false,
}: {
	src: string
	alt: string
	className?: string
	fill?: boolean
	width?: number
	height?: number
	loading?: "eager" | "lazy"
	fetchPriority?: "high" | "low" | "auto"
	decoding?: "async" | "auto" | "sync"
	preferNarrow?: boolean
}) {
	const sources = pictureSources(src)
	const fallback = preferNarrow ? cardImageSrc(src) : src

	return (
		<picture className={fill ? "contents" : undefined}>
			{sources.map((source) => (
				<source
					key={`${source.type ?? "img"}:${source.media ?? "all"}:${source.srcSet}`}
					media={source.media}
					srcSet={source.srcSet}
					type={source.type}
				/>
			))}
			<img
				alt={alt}
				className={cn(fill && "absolute inset-0 size-full", className)}
				decoding={decoding}
				fetchPriority={fetchPriority}
				height={fill ? undefined : height}
				loading={loading}
				src={fallback}
				width={fill ? undefined : width}
			/>
		</picture>
	)
}
