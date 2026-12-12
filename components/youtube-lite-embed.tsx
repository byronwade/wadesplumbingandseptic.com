"use client"

import { useState } from "react"

import {
	youtubeNocookieEmbedUrl,
	youtubeThumbnailUrl,
	youtubeWatchUrl,
} from "@/lib/video"

export function YouTubeLiteEmbed({
	videoId,
	title,
	caption,
	channelName,
	channelUrl,
}: {
	videoId: string
	title: string
	caption: string
	channelName: string
	channelUrl: string
}) {
	const [playing, setPlaying] = useState(false)
	const watchUrl = youtubeWatchUrl(videoId)
	const thumbnailUrl = youtubeThumbnailUrl(videoId)

	return (
		<figure className="youtube-lite not-prose my-8">
			<div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
				{playing ? (
					<iframe
						allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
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
							alt=""
							className="absolute inset-0 h-full w-full object-cover"
							decoding="async"
							height={720}
							loading="lazy"
							src={thumbnailUrl}
							width={1280}
						/>
						<span
							aria-hidden="true"
							className="absolute inset-0 grid place-items-center"
						>
							<span className="youtube-lite-play grid h-16 w-16 place-items-center rounded-full bg-red-600 shadow-lg">
								<span className="ml-0.5 border-y-8 border-l-[14px] border-y-transparent border-l-white" />
							</span>
						</span>
					</a>
				)}
			</div>
			<figcaption className="text-muted-foreground mt-3 text-sm leading-relaxed">
				{caption}{" "}
				<a
					className="text-link font-semibold"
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
