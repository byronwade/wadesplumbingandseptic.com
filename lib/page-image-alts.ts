/** Static image alt text from verified page metadata. Never client-injected. */

export const GENERIC_STOCK_ALTS = [
	"sewer and drain service equipment",
	"plumber installing steel pipes",
	"chrome sink drain close-up",
	"industrial plumbing with pressure gauge",
	"industrial plumbing system",
	"industrial building with machinery and pipes",
	"stacked concrete pipes ready for installation",
	"stacked concrete pipes for underground systems",
	"weathered drain cover",
	"chrome shower faucet",
	"whole-home water equipment",
	"pipes and greenery outdoors",
	"water heater service",
	"new construction plumbing rough-in",
	"outdoor plumbing pipes with gauges",
	"metal drain pipe on a residential plumbing wall",
] as const

const GENERIC_STOCK_ALT_SET = new Set<string>(GENERIC_STOCK_ALTS)

export function isGenericStockAlt(alt: string) {
	return GENERIC_STOCK_ALT_SET.has(alt.trim().toLowerCase())
}

export function cityServiceImageAlt(
	serviceTitle: string,
	locationName: string,
) {
	return `${serviceTitle} for ${locationName} homes`
}

export function serviceOfferingImageAlt(serviceTitle: string) {
	return `${serviceTitle} for Santa Cruz County homes`
}

/** Related cards inherit the item title when the stored alt is stock or empty. */
export function descriptiveCardImageAlt(
	alt: string | undefined,
	title: string,
) {
	const trimmed = alt?.trim() ?? ""
	if (!trimmed || isGenericStockAlt(trimmed) || trimmed.length < 24) {
		if (/santa cruz/i.test(title)) return title
		return `${title} for Santa Cruz County homes`
	}
	return trimmed
}
