/**
 * Citeable Quick Reference / Key Facts rows. Every detail is already in a
 * Leaks & Logic video article or a verified Santa Cruz County / EPA rule used
 * on this site. Do not add statistics, percentages, or unsourced claims here.
 */

export type QuickReferenceRow = {
	term: string
	detail: string
}

export type QuickReferenceBlock = {
	id: string
	heading: string
	intro: string
	rows: readonly QuickReferenceRow[]
}

export const sinkSmellQuickFacts: QuickReferenceBlock = {
	id: "sink-smell",
	heading: "Sink smell: key facts",
	intro:
		"From plumber Byron Wade's Leaks & Logic walkthrough on traps and sewer air. General information only, not a diagnosis of your house.",
	rows: [
		{
			term: "Draining is not a seal",
			detail:
				"A sink can drain and still let sewer air into the room. Draining only shows that the water left the bowl. It does not show whether enough water stayed in the P-trap to close the air passage.",
		},
		{
			term: "Seal depth",
			detail:
				"The 2024 International Plumbing Code generally calls for a liquid seal between two and four inches, with an allowance for deeper seals in certain accessible fixture designs. Codes differ by location.",
		},
		{
			term: "Unused fixtures",
			detail:
				"Water in a trap can evaporate during long disuse, or a leak can remove it. Refilling restores the barrier for the moment. If the smell returns, find out why the water disappeared.",
		},
		{
			term: "Safety",
			detail:
				"Your nose is not a reliable way to decide whether a sewer or tank space is safe. If you think a smell could be natural gas, leave and call your gas utility.",
		},
	],
}

export const frozenPipesQuickFacts: QuickReferenceBlock = {
	id: "frozen-pipes",
	heading: "Frozen pipes: key facts",
	intro:
		"From plumber Byron Wade's Leaks & Logic walkthrough of one water line through a hard freeze. Follow your local water utility's guidance.",
	rows: [
		{
			term: "The leak can wait",
			detail:
				"A pipe can split where the water is still liquid. Ice can shut off the supply while pressure builds. When the ice lets go, the leak shows up on the warmer day.",
		},
		{
			term: "Ice on the split",
			detail:
				"Ice sitting on a split does not prove that ice broke the pipe. In the copper tubing experiment described in the video, plugs grew, the copper split, and escaped water then froze.",
		},
		{
			term: "Volume change",
			detail:
				"Water takes up about nine percent more room as ice. In a closed stretch of pipe, that extra room shows up as pressure on the wall.",
		},
		{
			term: "If a pipe bursts",
			detail:
				"Shut off the water if you can reach the valve safely. Stay clear of water near electricity. Never use an open flame to thaw a pipe. Leave a drip on the faucet that actually feeds the cold stretch.",
		},
	],
}

export const pexLeakQuickFacts: QuickReferenceBlock = {
	id: "pex-leaks",
	heading: "PEX leaks: key facts",
	intro:
		"From plumber Byron Wade's Leaks & Logic investigation of hot-water PEX leaks. Lawsuit claims are allegations. The companies involved dispute them.",
	rows: [
		{
			term: "First leak versus second",
			detail:
				"The first leak is a repair. A second leak is a reason to record the product, where it sat, whether circulation was present, and whether the failure was a tube crack or a connection leak before anyone talks about replacing more than the section that failed.",
		},
		{
			term: "Hot versus cold",
			detail:
				"Hot and cold PEX of the same apparent age can have different exposure histories. In the 2021 Rauma study cited in the guide, a basement hot-water sample retained about 18 percent of its measured antioxidant after five years, and the matching cold sample retained 75 percent. That is not remaining life, and it is not a claim about a brand.",
		},
		{
			term: "Counting leaks",
			detail:
				"Ten leaks in one house are ten repair events. They are not ten separate houses.",
		},
		{
			term: "Litigation",
			detail:
				"Complaints against Uponor include contested allegations about antioxidant protection and manufacturing damage. Uponor disputes them and, in reporting by Atlanta News First, has said its piping met recognized standards and has pointed to installation and operating conditions. This site does not decide who is right.",
		},
	],
}

export const countySepticQuickFacts: QuickReferenceBlock = {
	id: "county-septic",
	heading: "Santa Cruz County septic: key facts",
	intro:
		"Attributed public rules. Wade's inspects and installs with your engineer. Wade's does not pump tanks.",
	rows: [
		{
			term: "EPA emptying interval",
			detail:
				"EPA's typical household interval is every 3 to 5 years, based on household size and tank size. EPA's typical household inspection is at least every three years, and generally once a year for systems with pumps.",
		},
		{
			term: "County emptying interval",
			detail:
				"Santa Cruz County Environmental Health recommends pumping every 5 to 10 years, depending on occupancy, water use, presence of a garbage disposal, and lifestyle. Use the inspection, not a calendar slogan.",
		},
		{
			term: "Who empties the tank",
			detail:
				"Pumping must be done by a county registered liquid waste hauler. Wade's Plumbing & Septic does not pump septic tanks.",
		},
		{
			term: "County Code 7.38.216 at sale",
			detail:
				"For a Santa Cruz County rural real estate transfer on a remaining tank, the pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. If the system is failing, the seller repairs it before sale, or buyer and seller file a Transfer of Responsibility. The buyer then applies for the repair permit within 30 days of close.",
		},
	],
}

export const episodeQuickFacts: Record<string, QuickReferenceBlock> = {
	"why-does-my-sink-smell-like-sewer": sinkSmellQuickFacts,
	"frozen-pipes-why-they-burst-where-theres-no-ice": frozenPipesQuickFacts,
	"pex-pinhole-leaks-why-a-second-leak-shows-up": pexLeakQuickFacts,
}

export const leaksAndLogicHubQuickFacts: readonly QuickReferenceBlock[] = [
	sinkSmellQuickFacts,
	frozenPipesQuickFacts,
	pexLeakQuickFacts,
]

export const factsPageQuickFacts: readonly QuickReferenceBlock[] = [
	countySepticQuickFacts,
	sinkSmellQuickFacts,
	frozenPipesQuickFacts,
	pexLeakQuickFacts,
]

export function quickFactsMarkdown(block: QuickReferenceBlock) {
	const rows = block.rows
		.map((row) => `- **${row.term}:** ${row.detail}`)
		.join("\n")
	return `## ${block.heading}

${block.intro}

${rows}`
}

export function quickFactsPlainText(blocks: readonly QuickReferenceBlock[]) {
	return blocks
		.map((block) => {
			const rows = block.rows
				.map((row) => `${row.term}: ${row.detail}`)
				.join("\n")
			return `${block.heading}\n${block.intro}\n${rows}`
		})
		.join("\n\n")
}
