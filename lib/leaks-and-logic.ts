import {
	youtubeThumbnailUrl,
	youtubeWatchUrl,
	type PostVideo,
	type PostVideoClip,
} from "@/lib/video"

export const LEAKS_AND_LOGIC_PATH = "/leaks-and-logic"

export const leaksAndLogicChannel = {
	name: "Leaks & Logic",
	creator: "Byron Wade",
	url: "https://www.youtube.com/channel/UCF9VyM1_XVkYiZ0eK-QRd5Q",
	handleUrl: "https://www.youtube.com/@LeaksAndLogic",
} as const

export const leaksAndLogicHub = {
	title: "Leaks & Logic",
	eyebrow: "YouTube education",
	description:
		"Leaks & Logic is plumber Byron Wade's YouTube series on traps, frozen pipes, and PEX leaks. Watch each video, then read the matching guide.",
} as const

export type LeaksAndLogicEpisode = {
	slug: string
	articleTitle: string
	summary: string
	video: PostVideo
}

const channelFields = {
	creator: leaksAndLogicChannel.creator,
	channelName: leaksAndLogicChannel.name,
	channelUrl: leaksAndLogicChannel.handleUrl,
} as const

function clips(
	items: Array<[name: string, startOffset: number, endOffset: number]>,
): PostVideoClip[] {
	return items.map(([name, startOffset, endOffset]) => ({
		name,
		startOffset,
		endOffset,
	}))
}

/**
 * Public Leaks & Logic walkthroughs hosted on this site. VideoObject
 * `uploadDate` values come from the live YouTube watch pages. Frozen pipes
 * and PEX dates are calendar days only; the watch HTML did not expose a
 * reliable clock time.
 */
export const leaksAndLogicEpisodes: readonly LeaksAndLogicEpisode[] = [
	{
		slug: "why-does-my-sink-smell-like-sewer",
		articleTitle: "Why Does My Sink Smell Like Sewer?",
		summary:
			"A sink can drain fine and still let drain air into the room. Dry traps, vents, and gurgling each point to a different cause.",
		video: {
			id: "X7WK43rkMis",
			name: "How a P-Trap Can Fail Even When Your Sink Drains Perfectly",
			description:
				"A P-trap holds water to keep sewer gas out. Your sink can drain perfectly and still lose that seal. Byron Wade explains why vents matter, how S-traps siphon, and what a gurgle can tell you.",
			uploadDate: "2026-12-12T17:38:05+00:00",
			duration: "PT24M37S",
			...channelFields,
			clips: clips([
				["How an S-trap siphons", 377, 432],
				["IPC vs. UPC trap arm lengths", 712, 783],
				["Dry traps in unused bathrooms", 1149, 1198],
			]),
		},
	},
	{
		slug: "frozen-pipes-why-they-burst-where-theres-no-ice",
		articleTitle: "Frozen Pipes: Why They Burst Where There's No Ice",
		summary:
			"A pipe can split where the water is still liquid, then leak after the thaw. Follow one line from the first ice to the shutoff.",
		video: {
			id: "QiTK1oCUnjQ",
			name: "Frozen Pipes: Why They Burst Where There's No Ice, and Leak After the Thaw",
			description:
				"A leak can show up on a warmer day after a hard freeze. Plumber Byron Wade follows one water line: what the first ice does, why a split often runs the long way, and why the water waits for the thaw.",
			uploadDate: "2026-12-16",
			duration: "PT15M47S",
			...channelFields,
			clips: clips([
				["Why did it leak on the warmer day?", 0, 68],
				["Which faucet would you open?", 403, 493],
				["The leak waits for the thaw", 818, 947],
			]),
		},
	},
	{
		slug: "pex-pinhole-leaks-why-a-second-leak-shows-up",
		articleTitle: "PEX Pinhole Leaks: Why a Second Leak Shows Up",
		summary:
			"The first leak is a repair. The second leak changes what evidence to keep before anyone talks about replacing more than the section that failed.",
		video: {
			id: "UlqhvQU4y0o",
			name: "Why Hot-Water PEX Leaks Keep Coming Back",
			description:
				"Plumber Byron Wade follows hot-water PEX leaks from inside the pipe to the lab, through polybutylene history, and explains what record a repipe recommendation should rest on. Lawsuit claims are described as allegations.",
			uploadDate: "2026-12-13",
			duration: "PT28M50S",
			...channelFields,
			clips: clips([
				["How a pipe wall changes", 108, 296],
				["What justifies a repipe?", 1413, 1730],
				["Ten leaks in one house are not ten houses", 1509, 1548],
			]),
		},
	},
]

export function leaksAndLogicEpisodePath(slug: string) {
	return `/${slug}`
}

export function leaksAndLogicWatchUrl(videoId: string) {
	return youtubeWatchUrl(videoId)
}

export function leaksAndLogicThumbnailUrl(videoId: string) {
	return youtubeThumbnailUrl(videoId)
}
