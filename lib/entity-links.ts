/**
 * Verified Wikipedia/Wikidata entity links for JSON-LD sameAs.
 *
 * Every Q-ID and Wikipedia title was checked against the English Wikipedia
 * pageprops API (wikibase_item) and, for ambiguous CDPs, Wikidata P131
 * (located in Santa Cruz County or the named county). Hydro-jetting has no
 * English Wikipedia article, so it is not listed. Do not invent Q-IDs.
 */

export function wikidataUrl(id: `Q${string}`) {
	return `https://www.wikidata.org/wiki/${id}` as const
}

export function wikipediaUrl(title: string) {
	return `https://en.wikipedia.org/wiki/${title.replaceAll(" ", "_")}`
}

export type TopicEntity = {
	name: string
	wikidataId: `Q${string}`
	wikipediaTitle: string
}

/**
 * LocalBusiness knowsAbout topics. Homepage JSON-LD uses the Wikidata URL
 * only (compact). Wikipedia titles are kept for tests and town-page graphs.
 */
export const plumbingTopicEntities = [
	{
		name: "Plumbing repair",
		wikidataId: "Q3241671",
		wikipediaTitle: "Plumbing",
	},
	{
		name: "Septic systems",
		wikidataId: "Q386300",
		wikipediaTitle: "Septic tank",
	},
	{
		name: "Septic inspection",
		wikidataId: "Q386300",
		wikipediaTitle: "Septic tank",
	},
	{
		name: "Drain cleaning",
		wikidataId: "Q3951623",
		wikipediaTitle: "Drain (plumbing)",
	},
	{
		name: "Water heaters",
		wikidataId: "Q27098513",
		wikipediaTitle: "Water heating",
	},
	{
		name: "Septic system installation",
		wikidataId: "Q1047095",
		wikipediaTitle: "Onsite sewage facility",
	},
	{
		name: "Engineered septic systems",
		wikidataId: "Q1047095",
		wikipediaTitle: "Onsite sewage facility",
	},
	{
		name: "Sewer line repair",
		wikidataId: "Q1805497",
		wikipediaTitle: "Sanitary sewer",
	},
	{
		name: "Commercial plumbing",
		wikidataId: "Q3241671",
		wikipediaTitle: "Plumbing",
	},
] as const satisfies readonly TopicEntity[]

export type TownEntity = {
	wikidataId: `Q${string}`
	wikipediaTitle: string
}

/**
 * Town hub Place sameAs. Keys match serviceAreaLocations slugs.
 * Every listed community has an English Wikipedia article.
 */
export const townEntities = {
	"santa-cruz": {
		wikidataId: "Q159232",
		wikipediaTitle: "Santa Cruz, California",
	},
	watsonville: {
		wikidataId: "Q913543",
		wikipediaTitle: "Watsonville, California",
	},
	"scotts-valley": {
		wikidataId: "Q598266",
		wikipediaTitle: "Scotts Valley, California",
	},
	capitola: {
		wikidataId: "Q986894",
		wikipediaTitle: "Capitola, California",
	},
	aptos: {
		wikidataId: "Q622269",
		wikipediaTitle: "Aptos, California",
	},
	"live-oak": {
		wikidataId: "Q81644",
		wikipediaTitle: "Live Oak, Santa Cruz County, California",
	},
	soquel: {
		wikidataId: "Q1898575",
		wikipediaTitle: "Soquel, California",
	},
	felton: {
		wikidataId: "Q2495480",
		wikipediaTitle: "Felton, California",
	},
	"ben-lomond": {
		wikidataId: "Q588934",
		wikipediaTitle: "Ben Lomond, California",
	},
	"boulder-creek": {
		wikidataId: "Q2195131",
		wikipediaTitle: "Boulder Creek, California",
	},
	brookdale: {
		wikidataId: "Q2892145",
		wikipediaTitle: "Brookdale, California",
	},
	davenport: {
		wikidataId: "Q3476179",
		wikipediaTitle: "Davenport, California",
	},
	freedom: {
		wikidataId: "Q2033190",
		wikipediaTitle: "Freedom, California",
	},
	corralitos: {
		wikidataId: "Q2339321",
		wikipediaTitle: "Corralitos, California",
	},
	"la-selva-beach": {
		wikidataId: "Q2380037",
		wikipediaTitle: "La Selva Beach, California",
	},
	"rio-del-mar": {
		wikidataId: "Q1898688",
		wikipediaTitle: "Rio del Mar, California",
	},
	pasatiempo: {
		wikidataId: "Q7141622",
		wikipediaTitle: "Pasatiempo, California",
	},
	"mount-hermon": {
		wikidataId: "Q3458733",
		wikipediaTitle: "Mount Hermon, California",
	},
	"bonny-doon": {
		wikidataId: "Q3476197",
		wikipediaTitle: "Bonny Doon, California",
	},
	zayante: {
		wikidataId: "Q960830",
		wikipediaTitle: "Zayante, California",
	},
	lompico: {
		wikidataId: "Q2838260",
		wikipediaTitle: "Lompico, California",
	},
	amesti: {
		wikidataId: "Q3301177",
		wikipediaTitle: "Amesti, California",
	},
	interlaken: {
		wikidataId: "Q600900",
		wikipediaTitle: "Interlaken, California",
	},
	"las-lomas": {
		wikidataId: "Q3460997",
		wikipediaTitle: "Las Lomas, California",
	},
	"twin-lakes": {
		wikidataId: "Q2133403",
		wikipediaTitle: "Twin Lakes, California",
	},
	"paradise-park": {
		wikidataId: "Q6060803",
		wikipediaTitle: "Paradise Park, California",
	},
	"day-valley": {
		wikidataId: "Q2933330",
		wikipediaTitle: "Day Valley, California",
	},
	"aptos-hills-larkin-valley": {
		wikidataId: "Q2987998",
		wikipediaTitle: "Aptos Hills-Larkin Valley, California",
	},
	"los-gatos": {
		wikidataId: "Q747509",
		wikipediaTitle: "Los Gatos, California",
	},
	saratoga: {
		wikidataId: "Q927163",
		wikipediaTitle: "Saratoga, California",
	},
} as const satisfies Record<string, TownEntity>

export const santaCruzCountyEntity = {
	wikidataId: "Q108122",
	wikipediaTitle: "Santa Cruz County, California",
} as const satisfies TownEntity

export type TopicName = (typeof plumbingTopicEntities)[number]["name"]

/**
 * /service-offerings/* slugs that map cleanly onto a verified topic.
 * Hydro-jetting is omitted on purpose: it has no English Wikipedia article.
 * Do not add a slug here unless the Wikidata Q-ID is already in
 * plumbingTopicEntities.
 */
export const serviceOfferingTopicNameBySlug = {
	"residential-plumbing": "Plumbing repair",
	"new-construction-plumbing": "Plumbing repair",
	"pipe-repair-and-replacement": "Plumbing repair",
	"commercial-plumbing-maintenance": "Commercial plumbing",
	"drain-cleaning": "Drain cleaning",
	"commercial-drain-cleaning": "Drain cleaning",
	"water-heater-installation": "Water heaters",
	"tankless-water-heater-installation": "Water heaters",
	"septic-system-installation": "Septic system installation",
	"engineered-septic-system-installation": "Engineered septic systems",
	"septic-tank-design-and-engineering": "Engineered septic systems",
	"septic-tank-inspection-and-assessment": "Septic inspection",
	"septic-system-certification": "Septic inspection",
	"septic-tank-repair-and-replacement": "Septic systems",
	"septic-tank-maintenance-and-care": "Septic systems",
	"drainfield-repair-and-replacement": "Septic systems",
	"septic-tank-leach-field-repair-and-replacement": "Septic systems",
	"commercial-septic-services": "Septic systems",
	"trenchless-sewer-line-replacement": "Sewer line repair",
	"sewer-line-inspection": "Sewer line repair",
} as const satisfies Record<string, TopicName>

const topicEntityByName = new Map<TopicName, TopicEntity>(
	plumbingTopicEntities.map((topic) => [topic.name, topic]),
)

export function serviceOfferingTopic(slug: string): TopicEntity | undefined {
	if (!(slug in serviceOfferingTopicNameBySlug)) return undefined
	const name =
		serviceOfferingTopicNameBySlug[
			slug as keyof typeof serviceOfferingTopicNameBySlug
		]
	return topicEntityByName.get(name)
}

/** Canonical Wikidata sameAs for a Service page, when the mapping is verified. */
export function serviceOfferingSameAs(slug: string) {
	const topic = serviceOfferingTopic(slug)
	return topic ? wikidataUrl(topic.wikidataId) : undefined
}

export function knowsAboutJsonLd() {
	return plumbingTopicEntities.map((topic) => ({
		"@type": "Thing" as const,
		name: topic.name,
		sameAs: wikidataUrl(topic.wikidataId),
	}))
}

export function knowsAboutNames() {
	return plumbingTopicEntities.map((topic) => topic.name)
}

export function townPlaceSameAs(slug: string): string[] | undefined {
	if (!(slug in townEntities)) return undefined
	const entity = townEntities[slug as keyof typeof townEntities]
	return [wikidataUrl(entity.wikidataId), wikipediaUrl(entity.wikipediaTitle)]
}

export function countyPlaceSameAs() {
	return [
		wikidataUrl(santaCruzCountyEntity.wikidataId),
		wikipediaUrl(santaCruzCountyEntity.wikipediaTitle),
	]
}
