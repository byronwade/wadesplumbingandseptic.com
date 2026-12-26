import type { GlossaryTopic } from "@/lib/glossary/types"
import {
	leaksAndLogicEpisodePath,
	leaksAndLogicEpisodes,
	type LeaksAndLogicEpisode,
} from "@/lib/leaks-and-logic"

/**
 * Plumbing glossary slugs that match a published Leaks & Logic episode.
 * Episode slugs must exist in `leaksAndLogicEpisodes`.
 */
export const plumbingWalkthroughSlugs = {
	"vacuum-breaker": ["how-a-hose-bibb-vacuum-breaker-works"],
	"hose-bib": [
		"how-a-hose-bibb-vacuum-breaker-works",
		"low-water-pressure-vs-low-flow-gauge-and-bucket",
	],
	"backflow-preventer": ["how-a-hose-bibb-vacuum-breaker-works"],
	"cross-connection": ["how-a-hose-bibb-vacuum-breaker-works"],
	"check-valve": ["how-a-hose-bibb-vacuum-breaker-works"],
	prv: [
		"how-a-pressure-reducing-valve-works",
		"low-water-pressure-vs-low-flow-gauge-and-bucket",
	],
	"expansion-tank": ["how-a-pressure-reducing-valve-works"],
	"t-and-p-relief-valve": ["how-a-pressure-reducing-valve-works"],
	"p-trap": ["why-does-my-sink-smell-like-sewer"],
	"plumbing-trap": ["why-does-my-sink-smell-like-sewer"],
	"pex-pipe": ["pex-pinhole-leaks-why-a-second-leak-shows-up"],
	"leak-detection": ["pex-pinhole-leaks-why-a-second-leak-shows-up"],
	"copper-pipe": ["frozen-pipes-why-they-burst-where-theres-no-ice"],
	"water-line": ["frozen-pipes-why-they-burst-where-theres-no-ice"],
	"supply-line": ["frozen-pipes-why-they-burst-where-theres-no-ice"],
	"faucet-aerator": ["low-water-pressure-vs-low-flow-gauge-and-bucket"],
	"shower-valve": ["low-water-pressure-vs-low-flow-gauge-and-bucket"],
	"mixing-valve": ["low-water-pressure-vs-low-flow-gauge-and-bucket"],
	"water-softener": ["low-water-pressure-vs-low-flow-gauge-and-bucket"],
} as const satisfies Record<string, readonly string[]>

const episodeBySlug = new Map(
	leaksAndLogicEpisodes.map((episode) => [episode.slug, episode]),
)

export function glossaryWalkthroughsFor(
	topic: GlossaryTopic,
	slug: string,
): LeaksAndLogicEpisode[] {
	if (topic !== "plumbing") return []
	const episodeSlugs =
		plumbingWalkthroughSlugs[slug as keyof typeof plumbingWalkthroughSlugs]
	if (!episodeSlugs) return []
	return episodeSlugs.flatMap((episodeSlug) => {
		const episode = episodeBySlug.get(episodeSlug)
		return episode ? [episode] : []
	})
}

export function isLeaksAndLogicArticlePath(href: string) {
	return leaksAndLogicEpisodes.some(
		(episode) => leaksAndLogicEpisodePath(episode.slug) === href,
	)
}

export function glossaryWalkthroughLinks() {
	return Object.entries(plumbingWalkthroughSlugs).flatMap(
		([termSlug, episodeSlugs]) =>
			episodeSlugs.map((episodeSlug) => ({
				topic: "plumbing" as const,
				termSlug,
				episodeSlug,
				href: leaksAndLogicEpisodePath(episodeSlug),
			})),
	)
}
