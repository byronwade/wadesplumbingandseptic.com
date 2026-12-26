import type { Route } from "next"
import Link from "next/link"
import { ArrowRight, CalendarDays } from "@/components/icons"

import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import type { ArchiveItem } from "@/lib/archive"
import { descriptiveCardImageAlt } from "@/lib/page-image-alts"
import { cardImageSrc, pictureSources } from "@/lib/responsive-image"
import { getServiceImage } from "@/lib/service-images"
import { cn } from "@/lib/utils"
import { resolveVerifiedPhoto } from "@/lib/verified-photos"

function formatCardDate(date: string) {
	return new Intl.DateTimeFormat("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${date}T00:00:00Z`))
}

export function ContentCard({
	item,
	variant,
	featured = false,
}: {
	item: ArchiveItem
	variant: "service" | "tip"
	/** @deprecated View counts stay off public cards. */
	preferTrending?: boolean
	/** Lead card of an archive page: spans the row, photo beside the copy when wide. */
	featured?: boolean
}) {
	const image =
		variant === "service"
			? getServiceImage(item.category, item.image, item.slug)
			: resolveVerifiedPhoto(item.image, {
					slug: item.slug,
					title: item.title,
					role: "hero",
				})

	const showDate = variant === "tip" && Boolean(item.date)

	const media = (
		<Link
			prefetch={false}
			aria-label={`${item.category}: ${variant === "service" ? "View" : "Read"} ${item.title}`}
			className="card-media bg-muted relative block aspect-16/9 overflow-hidden"
			href={item.href as Route}

			tabIndex={-1}
		>
			{/*
			  Local files skip /_next/image, so next/image would send the full
			  original. Picture + a 640/828px sibling keeps archive cards small.
			*/}
			<picture>
				{pictureSources(image).map((source) => (
					<source
						key={`${source.type ?? "img"}:${source.media ?? "all"}:${source.srcSet}`}
						media={source.media}
						srcSet={source.srcSet}
						type={source.type}
					/>
				))}
				<img
					alt={descriptiveCardImageAlt(item.imageAlt, item.title)}
					className="absolute inset-0 size-full object-cover"
					decoding="async"
					height={360}
					loading="lazy"
					src={cardImageSrc(image)}
					width={640}
				/>
			</picture>
		</Link>
	)

	const copy = (
		<>
			<CardHeader className="flex-1 pb-[var(--space-card)]">
				<CardTitle className="group-hover:text-primary transition-colors">
					<Link
						className="tap-link"
						prefetch={false}
						href={item.href as Route}
					>
						{item.title}
					</Link>
				</CardTitle>
				<CardDescription className={featured ? undefined : "line-clamp-3"}>
					{item.description}
				</CardDescription>
				<Link
					prefetch={false}
					aria-label={
						variant === "service" ? `View ${item.title}` : `Read ${item.title}`
					}
					className="text-primary mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
					href={item.href as Route}
				>
					{variant === "service" ? "View service" : "Read guide"}
					<ArrowRight
						aria-hidden="true"
						className="size-4 transition-transform group-hover:translate-x-1"
					/>
				</Link>
			</CardHeader>

			{showDate && item.date ? (
				<div className="card-foot border-border text-muted-foreground border-t">
					<p className="type-meta inline-flex items-center gap-2 font-semibold text-inherit">
						<CalendarDays
							aria-hidden="true"
							className="text-primary size-3.5 shrink-0"
						/>
						<time dateTime={item.date}>{formatCardDate(item.date)}</time>
					</p>
				</div>
			) : null}
		</>
	)

	return (
		<Card
			className={cn(
				"explore-tile group h-full overflow-hidden border-0 shadow-none",
				featured && "card-featured",
			)}
		>
			{featured ? (
				<div className="card-featured-body">
					{media}
					<div className="card-featured-copy">{copy}</div>
				</div>
			) : (
				<>
					{media}
					{copy}
				</>
			)}
		</Card>
	)
}
