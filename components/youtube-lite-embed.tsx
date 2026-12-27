"use client"

import { useState } from "react"

import {
	YOUTUBE_IFRAME_ALLOW,
	youtubeNocookieEmbedUrl,
	youtubeThumbnailUrl,
	youtubeWatchUrl,
} from "@/lib/video"
import { cn } from "@/lib/utils"

export function YouTubeLiteEmbed({
	videoId,
	title,
	caption,
	channelName,
	channelUrl,
	className,
	priority = false,
}: {
	videoId: string
	title: string
	caption: string
	channelName: string
	channelUrl: string
	className?: string
	/** Eager LCP load when this facade is the film hero, not an in-body embed. */
	priority?: boolean
}) {
	const [playing, setPlaying] = useState(false)
	const watchUrl = youtubeWatchUrl(videoId)
	const thumbnailUrl = youtubeThumbnailUrl(videoId)

	return (
		<figure className={cn("youtube-lite not-prose my-8", className)}>
			<div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
				{playing ? (
					<iframe
						allow={YOUTUBE_IFRAME_ALLOW}
						allowFullScreen
						className="absolute inset-0 h-full w-full border-0"
						referrerPolicy="strict-origin-when-cross-origin"
						src={youtubeNocookieEmbedUrl(videoId, true)}
						title={title}
					/>
				) : (
					<a
						aria-label={`Play video: ${title}`}
						className="absolute inset-0 block"
						href={watchUrl}
						onClick={(event) => {
							event.preventDefault()
							setPlaying(true)
						}}
						rel="noreferrer"
						target="_blank"
					>
						{/* Native img: i.ytimg.com thumbnail, no next/image or third-party JS. */}
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							alt={`${title} video thumbnail`}
							className="absolute inset-0 h-full w-full object-cover"
							decoding="async"
							fetchPriority={priority ? "high" : "low"}
							height={720}
							loading={priority ? "eager" : "lazy"}
							src={thumbnailUrl}
							width={1280}
						/>
						<span
							aria-hidden="true"
							className="absolute inset-0 grid place-items-center"
						>
							<span className="youtube-lite-play">
								<span className="youtube-lite-play-icon" />
							</span>
						</span>
					</a>
				)}
			</div>
			<figcaption className="text-on-dark-muted mt-3 text-sm leading-relaxed">
				{caption}{" "}
				<a
					className="text-on-dark font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current"
					href={channelUrl}
					rel="noreferrer"
					target="_blank"
				>
					{channelName}
				</a>
				.
			</figcaption>
		</figure>
	)
}
