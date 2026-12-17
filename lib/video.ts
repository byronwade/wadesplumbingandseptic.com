export const YOUTUBE_NOCOOKIE_ORIGIN = "https://www.youtube-nocookie.com"
export const YOUTUBE_IMG_ORIGIN = "https://i.ytimg.com"
export const YOUTUBE_WATCH_ORIGIN = "https://www.youtube.com"
export const YOUTUBE_IFRAME_ALLOW =
	"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"

const YOUTUBE_VIDEO_ID = /^[\w-]{11}$/

export type PostVideoClip = {
	name: string
	startOffset: number
	endOffset: number
}

export type PostVideo = {
	id: string
	name: string
	description: string
	uploadDate: string
	duration: string
	creator: string
	channelName: string
	channelUrl: string
	clips: PostVideoClip[]
}

function asTrimmedString(value: unknown) {
	return typeof value === "string" ? value.trim() : ""
}

function asOffset(value: unknown) {
	return typeof value === "number" && Number.isFinite(value) && value >= 0
		? Math.floor(value)
		: undefined
}

function parseClip(value: unknown): PostVideoClip | undefined {
	if (!value || typeof value !== "object") return undefined
	const record = value as Record<string, unknown>
	const name = asTrimmedString(record.name)
	const startOffset = asOffset(record.startOffset)
	const endOffset = asOffset(record.endOffset)
	if (!name || startOffset === undefined || endOffset === undefined) {
		return undefined
	}
	if (endOffset < startOffset) return undefined
	return { name, startOffset, endOffset }
}

/** Frontmatter `video:` block for a YouTube walkthrough on an Expert Tips post. */
export function parsePostVideo(value: unknown): PostVideo | undefined {
	if (!value || typeof value !== "object") return undefined
	const record = value as Record<string, unknown>
	const id = asTrimmedString(record.id)
	if (!YOUTUBE_VIDEO_ID.test(id)) return undefined

	const name = asTrimmedString(record.name)
	const description = asTrimmedString(record.description)
	const uploadDate = asTrimmedString(record.uploadDate)
	const duration = asTrimmedString(record.duration)
	const creator = asTrimmedString(record.creator)
	const channelName = asTrimmedString(record.channelName)
	const channelUrl = asTrimmedString(record.channelUrl)
	if (
		!name ||
		!description ||
		!uploadDate ||
		!duration ||
		!creator ||
		!channelName ||
		!channelUrl
	) {
		return undefined
	}

	const clips = Array.isArray(record.clips)
		? record.clips.flatMap((clip) => {
				const parsed = parseClip(clip)
				return parsed ? [parsed] : []
			})
		: []

	return {
		id,
		name,
		description,
		uploadDate,
		duration,
		creator,
		channelName,
		channelUrl,
		clips,
	}
}

export function youtubeWatchUrl(videoId: string, startOffset?: number) {
	const url = `${YOUTUBE_WATCH_ORIGIN}/watch?v=${videoId}`
	return startOffset && startOffset > 0 ? `${url}&t=${startOffset}s` : url
}

export function youtubeEmbedUrl(videoId: string) {
	return `${YOUTUBE_WATCH_ORIGIN}/embed/${videoId}`
}

export function youtubeNocookieEmbedUrl(videoId: string, autoplay = false) {
	const base = `${YOUTUBE_NOCOOKIE_ORIGIN}/embed/${videoId}`
	return autoplay ? `${base}?autoplay=1` : base
}

export function youtubeThumbnailUrl(videoId: string) {
	return `${YOUTUBE_IMG_ORIGIN}/vi/${videoId}/maxresdefault.jpg`
}

const ISO_DURATION = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/

/** Whole minutes from an ISO 8601 duration such as PT24M37S. Seconds are dropped. */
export function youtubeDurationMinutes(duration: string) {
	const match = duration.trim().toUpperCase().match(ISO_DURATION)
	if (!match) return undefined
	const hours = match[1] ? Number(match[1]) : 0
	const minutes = match[2] ? Number(match[2]) : 0
	if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return undefined
	const total = hours * 60 + minutes
	return total > 0 ? total : undefined
}

/** Caption used above the channel link on a lite YouTube embed. */
export function youtubeWalkthroughCaption(duration: string) {
	const minutes = youtubeDurationMinutes(duration)
	if (!minutes) return "Watch the full walkthrough on"
	return `Watch the full ${minutes} minute walkthrough on`
}
