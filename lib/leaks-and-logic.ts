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
		"Leaks & Logic is plumber Byron Wade's YouTube series on traps, frozen pipes, PEX leaks, water pressure, and hose bibs. Watch, then read the matching guide.",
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
 * `uploadDate` values come from the live YouTube watch pages. PEX is a
 * calendar day only; the watch HTML did not expose a reliable clock time.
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
			id: "6vpSebms0B0",
			name: "Frozen Pipes: Why They Burst Where There's No Ice, and Leak After the Thaw",
			description:
				"A leak can show up on a warmer day after a hard freeze. Plumber Byron Wade follows one water line: what the first ice does, why a split often runs the long way, and why the water waits for the thaw.",
			uploadDate: "2026-12-19T12:47:24+00:00",
			duration: "PT14M10S",
			...channelFields,
			clips: clips([
				["Why did it leak on the warmer day?", 0, 62],
				["Which faucet would you open?", 361, 442],
				["The leak waits for the thaw", 726, 850],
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
	{
		slug: "how-a-pressure-reducing-valve-works",
		articleTitle: "How a Pressure-Reducing Valve Works",
		summary:
			"The water main can run at 150 psi. The house should see 80 or less. One valve stands in between, and it has no way to tell you when it quits.",
		video: {
			id: "LNaVrshPBxU",
			name: "The Valve Between 150 PSI and Your House | How a Pressure-Reducing Valve Works",
			description:
				"The water main under your street can run at 150 PSI. Nothing in your house is supposed to see more than 80. Plumber Byron Wade explains how a pressure-reducing valve works, why the code lets it fail open, and the overnight test that tells you if yours is still doing its job.",
			uploadDate: "2026-12-19T14:00:33+00:00",
			duration: "PT14M8S",
			...channelFields,
			clips: clips([
				["What's standing in between", 0, 30],
				["Why the street runs so high", 30, 126],
				["The two-thousand-year-old fix", 126, 211],
				["A weight becomes a spring", 211, 298],
				["Inside the valve", 298, 390],
				["How it holds fifty", 390, 511],
				["What the code says", 511, 611],
				["The problem it creates", 611, 733],
				["How they wear out", 733, 789],
				["The one honest test", 789, 848],
			]),
		},
	},
	{
		slug: "how-a-hose-bibb-vacuum-breaker-works",
		articleTitle: "How a Hose Bibb Vacuum Breaker Works",
		summary:
			"A submerged garden hose can pull dirty water backward into drinking pipes. The brass fitting on the faucet is a vacuum breaker, not a universal backflow preventer.",
		video: {
			id: "RYx1hHk6wVM",
			name: "Why Is This Brass Thing on Your Hose Bibb?",
			description:
				"Ever shut off a garden hose and gotten sprayed by that little brass fitting? Follow the water from a submerged hose back toward the house, then watch what happens when a check valve closes and an air vent opens. Plumber Byron Wade looks at a documented Texas pesticide incident, the limits of a hose connection vacuum breaker, and why an older faucet can raise a different code question than a new installation.",
			uploadDate: "2026-12-21T02:00:20+00:00",
			duration: "PT10M44S",
			...channelFields,
			clips: clips([
				["The fitting on your faucet", 0, 52],
				["How a garden hose can flow backward", 52, 121],
				["A pesticide tank in Texas", 121, 164],
				["Inside the vacuum breaker", 164, 217],
				["Backpressure and continuous pressure", 217, 310],
				["Corpus Christi's water advisory", 310, 384],
				["Where the rules came from", 384, 443],
				["Air gaps and movable outlets", 443, 463],
				["Plumbing codes and local requirements", 463, 574],
				["What to check at your faucet", 574, 644],
			]),
		},
	},
	{
		slug: "low-water-pressure-vs-low-flow-gauge-and-bucket",
		articleTitle: "Low Water Pressure vs. Low Flow: Gauge and Bucket",
		summary:
			"A 60 psi gauge reading can still leave a weak shower. Pressure is the push. Flow is the water you feel. Check both with a gauge and a bucket.",
		video: {
			id: "4yWOBAXPCeM",
			name: "Low Water Pressure or Low Flow? How to Tell With a Gauge and a Bucket",
			description:
				"The gauge on your hose bib says 60 PSI, and the shower still barely runs. Water pressure and water flow are two different things. Plumber Byron Wade shows where the push comes from, why a thumb on a hose does not make more pressure, a hydrant test where less water gave a higher reading, and how to check your house with a gauge and a bucket.",
			uploadDate: "2026-12-26T14:00:34+00:00",
			duration: "PT10M58S",
			...channelFields,
			clips: clips([
				["60 PSI and a weak shower", 0, 39],
				["Pressure is the push, flow is the water", 39, 145],
				["Where the push comes from", 145, 294],
				["Your thumb on the hose", 294, 329],
				["Less water, higher reading", 329, 371],
				["What the code asks for at the shower", 371, 439],
				["When somebody flushes", 439, 495],
				["What's in the way", 495, 547],
				["If you're on a well", 547, 587],
				["How to check your own house", 587, 658],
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
