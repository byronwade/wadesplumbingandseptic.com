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

export const hoseBibbVacuumBreakerQuickFacts: QuickReferenceBlock = {
	id: "hose-bibb-vacuum-breaker",
	heading: "Hose bibb vacuum breaker: key facts",
	intro:
		"From plumber Byron Wade's Leaks & Logic walkthrough of a hose connection vacuum breaker. General information only, not a diagnosis of your house.",
	rows: [
		{
			term: "Backsiphonage",
			detail:
				"If a hose end sits in water you would never drink, and supply pressure drops far enough, that water can be pulled backward into drinking-water piping. The submerged hose is a cross-connection.",
		},
		{
			term: "Check closes, vent opens",
			detail:
				"A typical hose connection vacuum breaker is built around a check valve and an atmospheric air vent. When upstream pressure is lost, the check closes toward the supply, the air vent opens, and the siphon breaks.",
		},
		{
			term: "ASSE 1011 limits",
			detail:
				"A typical hose connection vacuum breaker listed to ASSE 1011 is intended to protect against backsiphonage and a limited amount of low-head backpressure, such as an elevated hose. It is not a universal backflow preventer, and it is not intended to remain under continuous water pressure for more than 12 hours.",
		},
		{
			term: "Rules are not the same everywhere",
			detail:
				"Hose connection protection shows up in model codes (2021 IPC 608.15.4.2, IRC P2902.4.3, UPC 603.5.7), but the same section number and retrofit rule do not apply to every home in all 50 states. A new-install rule does not automatically require every older untouched faucet to be retrofitted tomorrow. Check the code and water supplier requirements that govern the property.",
		},
	],
}

export const pressureVsFlowQuickFacts: QuickReferenceBlock = {
	id: "pressure-vs-flow",
	heading: "Low pressure vs. low flow: key facts",
	intro:
		"From plumber Byron Wade's Leaks & Logic walkthrough of pressure versus flow. General information only, not a diagnosis of your house.",
	rows: [
		{
			term: "Pressure versus flow",
			detail:
				"Pressure is the push, measured in pounds per square inch. Flow is how much water actually shows up, measured in gallons per minute. That flow number is what you feel standing in the shower. A hose with the nozzle shut can sit hard at pressure and still put out nothing.",
		},
		{
			term: "Static versus residual",
			detail:
				"Static is the reading with nothing flowing. Residual is what is left with water running. Pentair, a well pump maker, calls the no-flow reading deadhead pressure. The code does not judge a fixture by a gauge with everything off. It sets what each fixture has to get while it is running.",
		},
		{
			term: "What the code asks for at the shower",
			detail:
				"In the 2021 International Plumbing Code, the shower is 2.5 gallons a minute at a flow pressure of 8 psi while it is running, not 60 on a gauge with everything off. A shower with a pressure-balancing valve needs 20. When static pressure in a building goes over 80 psi, the code wants a pressure-reducing valve. Your city may write its own numbers.",
		},
		{
			term: "Gauge and bucket",
			detail:
				"DIY is a hose-bib gauge with everything off, the same gauge with the tub spout open, and a timed bucket at the tub and at the problem fixture. Then clean the aerator and make sure every valve is open all the way. If the faucet is clean and the bucket is still slow, call a licensed plumber to look at the pipe itself.",
		},
	],
}

export const prvQuickFacts: QuickReferenceBlock = {
	id: "prv",
	heading: "Pressure-reducing valve: key facts",
	intro:
		"From plumber Byron Wade's Leaks & Logic walkthrough of a pressure-reducing valve. General information only, not a diagnosis of your house.",
	rows: [
		{
			term: "Street versus house",
			detail:
				"The water main under the street can run at 150 psi, enough to push water 340 ft straight up. Nothing in the house is supposed to see more than 80.",
		},
		{
			term: "80 is the ceiling, not the target",
			detail:
				"Where static pressure (nothing flowing, every faucet shut) tops 80 psi, the International Plumbing Code section 604.8 and the Uniform Plumbing Code section 608.2 require an approved pressure-reducing valve with a strainer. EPA's WaterSense program caps a new home at 60. Your city can amend the book.",
		},
		{
			term: "Fail open",
			detail:
				"The international code says the valve has to be designed so that if it fails, it stays open. Water keeps coming. Nothing in that rule says the pressure behind it stays safe. A dead valve does not look dead.",
		},
		{
			term: "The overnight test",
			detail:
				"DIY is a hose-bib pressure gauge with a red max needle on a connection the valve feeds, left overnight. Over 80 in the morning is a clue, not a diagnosis. Call a licensed plumber to clean, rebuild, reset, or replace the valve, or to add an expansion tank. That work is on the main water line.",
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

export const conventionalVsEngineeredQuickFacts: QuickReferenceBlock = {
	id: "conventional-vs-engineered",
	heading: "Quick reference",
	intro:
		"When a conventional tank and gravity field is enough in Santa Cruz County, and when an engineered system is the path. Wade's installs to the permitted plan. Wade's does not pump tanks.",
	rows: [
		{
			term: "When conventional fits",
			detail:
				"A tank plus a gravity leach field in native soil, when perc, soil, slope, groundwater separation, and setbacks meet Santa Cruz County standards and the field size fits the parcel.",
		},
		{
			term: "When engineered fits",
			detail:
				"When those standards cannot be met, or the county prohibits a conventional OWTS on the parcel. Steep or tight lots in Felton, Ben Lomond, Boulder Creek, and Bonny Doon are a common reason a gravity field will not fit. The designer and County Environmental Health decide what the parcel can support.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"Start with a site assessment and soil or perc information, not a preference for one system type. Perc tests and the design come from your engineer. Wade's reviews the site with that engineer, flags access and plumbing constraints, and installs to the permitted plan. Wade's does not design the system and does not pump tanks.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, bedroom count, any soil report or county letter, and your engineer's name if you already have one.",
		},
	],
}

export const hydroJettingVsSnakingQuickFacts: QuickReferenceBlock = {
	id: "hydro-jetting-vs-snaking",
	heading: "Quick reference",
	intro:
		"When a cable snake is enough for a Santa Cruz County drain, and when hydro jetting is the better tool. A camera inspection shows which situation you have. Wade's does not pump tanks.",
	rows: [
		{
			term: "When snaking fits",
			detail:
				"One fixture is slow, the clog is soft and close to the fixture, and the pipe history is known. A cable opens that blockage. It does not wash grease or scale off the wall.",
		},
		{
			term: "When hydro jetting fits",
			detail:
				"The same drain clogs after a recent cable pass, several fixtures slow at once, or a camera shows grease, scale, or root hair in a pipe that is still intact. Jetting is the wrong job for a cracked, collapsed, or badly separated pipe.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"Ask which fixtures are affected and how often the clog returns. Open the line safely if the home needs drains working today (snaking is often that first open-up). Camera when the story looks recurring or structural, or when the pipe is unknown. Then recommend jetting, targeted repair, or replacement based on that footage.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, which fixtures are slow, whether the house is on sewer or septic, and whether anyone poured a chemical opener.",
		},
	],
}

export const repairVsReplaceWaterHeaterQuickFacts: QuickReferenceBlock = {
	id: "repair-vs-replace-water-heater",
	heading: "Quick reference",
	intro:
		"When to repair versus replace a tank or tankless water heater for Santa Cruz County homes. Age is a guide, not a deadline. Condition and water quality matter more.",
	rows: [
		{
			term: "When repair fits",
			detail:
				"The tank itself is not leaking and the failure is a replaceable part, such as a thermostat, heating element, thermocouple, igniter, anode, or valve. A leak at a fitting, valve, or the temperature and pressure relief discharge is not the same as a leak from the tank body.",
		},
		{
			term: "When replacement fits",
			detail:
				"The tank body is leaking, rust is staining the base, or the unit is in the U.S. Department of Energy storage range of 10 to 15 years and keeps failing. The Energy Saver guide says most storage water heaters last 10 to 15 years, and tankless units can last more than 20. Age is only a guide.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"Look at the unit on site and say whether the tank is sound. On a replacement, the quote includes the permit, seismic strapping on a tank, and an expansion tank when the house is on a closed system, rather than treating those as extras after the old tank is out.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, fuel type, and photos of the unit and the area around it if it is safe to take them.",
		},
	],
}

export const tankVsTanklessWaterHeaterQuickFacts: QuickReferenceBlock = {
	id: "tank-vs-tankless-water-heater",
	heading: "Quick reference",
	intro:
		"When a storage tank is enough for a Santa Cruz County home, and when a tankless conversion is the path. Condition, fuel supply, and water quality matter more than the label on the old unit.",
	rows: [
		{
			term: "When a tank fits",
			detail:
				"Like-for-like storage is the cleanest path when the existing gas, vent, electrical, and space already support a tank, and when one household's hot-water use does not overlap at every fixture. Tank units still need seismic strapping and, on a closed system, an expansion tank.",
		},
		{
			term: "When tankless fits",
			detail:
				"Simultaneous showers or a tight closet make demand heating worth a look, and the house can feed the unit. DOE's Building America guideline notes that in most cases the in-house gas line serving a tankless unit will need to be 3/4 inch. Hard water and coastal salt air are ownership items, not reasons to skip the site look.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"Fuel type, vent path, gas meter and pipe size or electrical panel, cold-water supply, where the unit will sit, and whether the house is on a closed water system. We say whether a tank swap or a tankless conversion is honest for that layout before the old heater comes out.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, fuel type, and photos of the unit and the area around it if it is safe to take them.",
		},
	],
}

export const copperVsPexRepipingQuickFacts: QuickReferenceBlock = {
	id: "copper-vs-pex-repiping",
	heading: "Quick reference",
	intro:
		"When copper is a sound choice for a Santa Cruz County supply repipe, and when PEX is the better route. The installer uses a listed product and the matching fittings. This page does not rank brands.",
	rows: [
		{
			term: "When copper fits",
			detail:
				"Exposed runs, UV-prone locations, and sections that stay copper because they are still sound. Copper resists UV and high temperature better than many plastics when it is exposed. Pinhole leaks can develop in aggressive water or where pipes touch dissimilar metals.",
		},
		{
			term: "When PEX fits",
			detail:
				"Tight crawlspaces, attics, and homerun layouts where fewer joints and flexible routing matter. PEX resists freeze damage better than rigid copper in some installations. UV exposure degrades PEX, so outdoor use needs sleeving. A second hot-water PEX leak is a record-keeping conversation, not an automatic whole-house verdict.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"Pipe material you have now, which rooms leak or lose pressure, crawlspace and attic access, whether the failure is a tube crack or a connection leak, and whether one section or the whole house is involved. We explain the option for your layout rather than picking a material from an ad.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, whether the problem is supply or drain, and photos of exposed pipe if you have them.",
		},
	],
}

export const septicRepairVsReplacementQuickFacts: QuickReferenceBlock = {
	id: "septic-repair-vs-replacement",
	heading: "Quick reference",
	intro:
		"When a Santa Cruz County septic part can be repaired, and when the county path is a full conventional or engineered replacement. Wade's installs to the permitted plan. Wade's does not pump tanks.",
	rows: [
		{
			term: "When repair fits",
			detail:
				"The tank is structurally sound and still the size the county permitted, and the failure is a part: a baffle or sanitary tee, lid, riser, effluent filter, distribution box, effluent pump, or the sewer line from the house to the tank. Santa Cruz County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not require a permit.",
		},
		{
			term: "When replacement fits",
			detail:
				"The tank is cracked, collapsed, leaking, or too small; the drainfield can no longer accept effluent; the house no longer matches the permitted bedroom count or structures; or there is no permitted OWTS on file. Steep San Lorenzo Valley lots and nitrate concern areas often cannot reuse a conventional gravity field. The designer and County Environmental Health decide what the parcel can support.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"Access, lids, risers, baffles, the inlet and outlet, the sewer-to-tank line, the distribution box, and whether the field can still accept effluent. Perc tests and a new design come from your engineer when the county requires them. Wade's reviews the site with that engineer, flags access and plumbing constraints, and installs to the permitted plan. Wade's does not design the system and does not pump tanks.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, bedroom count, any county letter or pumping report, and your engineer's name if you already have one.",
		},
	],
}

export const heatPumpVsGasTanklessWaterHeaterQuickFacts: QuickReferenceBlock = {
	id: "heat-pump-vs-gas-tankless-water-heater",
	heading: "Quick reference",
	intro:
		"When a heat pump storage water heater is enough for a Santa Cruz County home, and when a gas tankless conversion is the path. Space, air, fuel supply, and water quality matter more than the label on the old unit.",
	rows: [
		{
			term: "When a heat pump fits",
			detail:
				"The house can give the unit a dedicated electrical circuit, a condensate drain, and enough surrounding air, usually in a garage rather than a sealed closet. Heat pump units are storage tanks, so they still need seismic strapping and, on a closed system, an expansion tank. ENERGY STAR says certified heat pump water heaters use less than half the energy of standard electric models. That comparison is to electric resistance, not to gas tankless.",
		},
		{
			term: "When gas tankless fits",
			detail:
				"Simultaneous showers or a tight closet make demand heating worth a look, and the house can feed the unit. DOE's Building America guideline notes that in most cases the in-house gas line serving a tankless unit will need to be 3/4 inch. Outdoor cabinets on the Capitola, Aptos, and Live Oak coast sit in salt air.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"Fuel type, vent path, gas meter and pipe size or electrical panel, cold-water supply, where the unit will sit, ambient air and clearance, condensate handling, and whether the house is on a closed water system. We say whether a heat pump tank or a gas tankless conversion is honest for that layout before the old heater comes out.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, fuel type, and photos of the unit and the area around it if it is safe to take them.",
		},
	],
}

export const trenchlessVsOpenTrenchSewerQuickFacts: QuickReferenceBlock = {
	id: "trenchless-vs-open-trench-sewer-replacement",
	heading: "Quick reference",
	intro:
		"When trenchless bursting or lining can replace a Santa Cruz County building sewer, and when an open trench is the honest path. A camera inspection shows which situation you have. Wade's does not pump tanks.",
	rows: [
		{
			term: "When trenchless fits",
			detail:
				"The camera shows a long failed run that is still round enough to burst or line, and the line sits under a driveway, patio, hillside landscaping, or mature trees you want to keep. Pipe bursting pulls a new pipe through the old one. Lining installs a cured-in-place liner inside a pipe that can still host it.",
		},
		{
			term: "When open trench fits",
			detail:
				"The camera shows a collapse, a sharp belly that holds water, an offset the liner cannot bridge, a missing section, or a line with the wrong pitch. A sag that we cannot regrade will collect solids again after lining because the low spot is still there. Hillside lots and tight driveways still need room for the trench when trenchless will not hold.",
		},
		{
			term: "What Wade's inspects first",
			detail:
				"A camera of the owner lateral, then locate the run at grade and look at where access pits or an open trench can sit. Intact pipes that are only clogged stay on drain cleaning or hydro jetting. Then recommend trenchless, open replacement, or a short section repair based on that footage.",
		},
		{
			term: "Free on-site quote",
			detail:
				"Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM (closed Saturday and Sunday), or email support@wadesinc.io. Quotes are free. Flat-rate pricing, quoted on site before work begins. Have the street address, whether the house is on sewer or septic, and any camera footage if you have it.",
		},
	],
}

export const episodeQuickFacts: Record<string, QuickReferenceBlock> = {
	"why-does-my-sink-smell-like-sewer": sinkSmellQuickFacts,
	"frozen-pipes-why-they-burst-where-theres-no-ice": frozenPipesQuickFacts,
	"pex-pinhole-leaks-why-a-second-leak-shows-up": pexLeakQuickFacts,
	"how-a-pressure-reducing-valve-works": prvQuickFacts,
	"how-a-hose-bibb-vacuum-breaker-works": hoseBibbVacuumBreakerQuickFacts,
	"low-water-pressure-vs-low-flow-gauge-and-bucket": pressureVsFlowQuickFacts,
}

export const compareQuickFacts: Record<string, QuickReferenceBlock> = {
	"conventional-vs-engineered-septic": conventionalVsEngineeredQuickFacts,
	"septic-repair-vs-replacement": septicRepairVsReplacementQuickFacts,
	"hydro-jetting-vs-snaking": hydroJettingVsSnakingQuickFacts,
	"repair-vs-replace-water-heater": repairVsReplaceWaterHeaterQuickFacts,
	"tank-vs-tankless-water-heater": tankVsTanklessWaterHeaterQuickFacts,
	"heat-pump-vs-gas-tankless-water-heater":
		heatPumpVsGasTanklessWaterHeaterQuickFacts,
	"copper-vs-pex-repiping": copperVsPexRepipingQuickFacts,
	"trenchless-vs-open-trench-sewer-replacement":
		trenchlessVsOpenTrenchSewerQuickFacts,
}

export const leaksAndLogicHubQuickFacts: readonly QuickReferenceBlock[] = [
	sinkSmellQuickFacts,
	frozenPipesQuickFacts,
	pexLeakQuickFacts,
	prvQuickFacts,
	hoseBibbVacuumBreakerQuickFacts,
	pressureVsFlowQuickFacts,
]

export const factsPageQuickFacts: readonly QuickReferenceBlock[] = [
	countySepticQuickFacts,
	sinkSmellQuickFacts,
	frozenPipesQuickFacts,
	pexLeakQuickFacts,
	prvQuickFacts,
	hoseBibbVacuumBreakerQuickFacts,
	pressureVsFlowQuickFacts,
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
