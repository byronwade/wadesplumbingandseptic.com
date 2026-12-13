export const confirmedHours =
	"Monday to Friday, 9:00 AM to 5:00 PM. Closed Saturday and Sunday"

export const confirmedPricing =
	"Flat-rate pricing, quoted on site before work begins."

/** Phrases that must never appear in generated llms text, JSON-LD, or public copy. */
export const bannedPublicPhrases = [
	"Satisfaction guaranteed",
	"Since 2005",
	"Fast response",
	"Need Help Now",
	"Act Now",
	"master plumber",
] as const

const bannedSchemaKeys =
	/^(?:priceRange|price|lowPrice|highPrice|aggregateRating|reviewCount|ratingValue|foundingDate|review|reviews)$/

function schemaTypes(value: unknown) {
	if (typeof value === "string") return [value]
	if (Array.isArray(value))
		return value.filter((entry): entry is string => typeof entry === "string")
	return []
}

/**
 * Walk generated JSON-LD for unverified schema fields and copy that would fail
 * the public business-fact rules (prices, emergency claims, pumping offers).
 */
export function jsonLdBusinessFactIssues(data: unknown, path = "$"): string[] {
	const issues: string[] = []

	function visit(value: unknown, here: string) {
		if (Array.isArray(value)) {
			value.forEach((item, index) => visit(item, `${here}[${index}]`))
			return
		}
		if (value && typeof value === "object") {
			for (const [key, child] of Object.entries(value)) {
				if (bannedSchemaKeys.test(key))
					issues.push(`${here}.${key}: unverified schema property`)
				if (key === "@type") {
					for (const type of schemaTypes(child)) {
						if (type === "Review" || type === "AggregateRating")
							issues.push(`${here}: banned schema type ${type}`)
					}
				}
				visit(child, `${here}.${key}`)
			}
			return
		}
		if (typeof value === "string") {
			for (const issue of businessFactIssues(value))
				issues.push(`${here}: ${issue}`)
			for (const phrase of bannedPublicPhrases) {
				if (value.toLowerCase().includes(phrase.toLowerCase()))
					issues.push(`${here}: banned phrase "${phrase}"`)
			}
		}
	}

	visit(data, path)
	return [...new Set(issues)]
}

/**
 * Wade's installs septic systems alongside engineers and does not pump tanks
 * (owner confirmed October 20, 2026). Educational advice such as "most tanks
 * need pumping every 3 to 5 years" and sump, well or effluent pumps are fine;
 * these shapes read as Wade's offering or performing the pumping.
 */
const septicPumpingOffer = [
	/septic-tank-cleaning-and-pumping|(?:service-offerings|santa-cruz)\/septic-pumping(?![\w-])/,
	/\bSeptic (?:Tank )?Pumping\b/,
	/\bpumping\s+(?:services?|coordination|visits?|trucks?)\b/i,
	/\bpump[- ]?(?:trucks?|outs?\s+services?)\b/i,
	/\bpumping\s+and\s+cleaning\b|\bcleaning\s+and\s+pumping\b/i,
	/\b(?:we(?:'ve|’ve| have| will|'ll|’ll)?|our (?:team|crews?|technicians|experts)(?: at [^,.]+?)?)\s+(?:also\s+|can\s+|will\s+)?(?:(?:inspect your tank,\s+)?pump(?:s|ed)?|pump it)\b/i,
	/\bschedule\s+(?:your\s+|regular\s+|a\s+)?(?:septic\s+)?(?:tank\s+)?pumping\b/i,
	// Service-list bullets such as "- Routine tank pumping sized to your home".
	/^[ \t]*[-*][ \t]+(?:(?:routine|scheduled)\s+)?(?:(?:septic\s+)?tank\s+|septic\s+)?pumping\b/im,
]

/** Public copy rules confirmed by the owner on October 19, 2026. */
export function businessFactIssues(source: string): string[] {
	// External link targets are cited sources, not Wade's copy (a Red Cross URL
	// contains "emergencies"). Relative links are still checked.
	const text = source.replace(/\]\(https?:\/\/[^)\s]+\)/g, "]()")
	const issues: string[] = []
	if (/\$\s*\d|\b\d[\d,.]*\s*(?:dollars|USD)\b/i.test(text)) {
		issues.push("numeric monetary amount")
	}
	if (/\bprice\s*range\b|\bprices?\s+(?:range|ranging)\b/i.test(text)) {
		issues.push("price range")
	}
	if (
		/\bemergenc(?:y|ies)\b|24\s*\/\s*7|after[ -]hours|\burgent\b|\bsame[- ]day (?:service|dispatch|availability|emergency|repairs?)\b|\b24[ -]?hours?\s+(?:service|plumber|plumbing|availability|dispatch)\b/i.test(
			text,
		)
	) {
		issues.push("unavailable service claim")
	}
	if (/\bneed help now\b|\bact now\b/i.test(text)) {
		issues.push("urgent heading")
	}
	if (/\b(?:transparent|competitive) (?:pricing|rates)\b/i.test(text)) {
		issues.push("unverified price claim")
	}
	if (/\bcustomer satisfaction\b/i.test(text)) {
		issues.push("satisfaction guarantee")
	}
	if (
		/\bcertified professionals\b|\bour certified\b|\bcertified (?:technicians?|team|experts?|expertise)\b|\blicensed and certified\b/i.test(
			text,
		)
	) {
		issues.push("unverified certification")
	}
	if (/\bmaster plumbers?\b/i.test(text)) {
		issues.push("unverified credential")
	}
	if (
		/\bdecades of experience\b|\b\d{2,}\+?\s+years(?:\s+of)?\s+experience\b|\byears in business\b/i.test(
			text,
		)
	) {
		issues.push("unverified years claim")
	}
	if (
		/\barrive on time\b|\bprompt service\b|\barrive promptly\b|\bbooked quickly\b|\bget (?:you|us) booked quickly\b/i.test(
			text,
		)
	) {
		issues.push("unverified response-time claim")
	}
	if (
		/\b(?:we|our team|Wade's|Wade’s)\b.{0,100}\bdesign(?:s|ed)? a (?:septic )?system\b/i.test(
			text,
		)
	) {
		issues.push("unverified design claim")
	}
	if (/\b0\s*%\s*interest\b/i.test(text)) {
		issues.push("unverified financing claim")
	}
	if (
		/\b4\.9\b|\b5[ -]star\b|★|California\s*(?:&|and)\s*Georgia/i.test(text) ||
		/\b\d{1,6}(?:,\d{3})?\+?[ \t]+(?:google[ \t]+)?reviews\b|\bgoogle[ \t]+rating\b|\b\d\.\d[ \t]*\/[ \t]*5(?:[ \t]*stars?)?\b|\b\d[ \t]*\/[ \t]*5[ \t]*stars?\b|\brated[ \t]+\d(?:\.\d)?[ \t]+(?:stars?|out of 5)\b/i.test(
			text,
		)
	) {
		issues.push("unverified rating or trust claim")
	}
	if (
		/\b(?:since|established|est\.?|founded(?: in)?)\s+(?:19|20)\d{2}\b/i.test(
			text,
		)
	) {
		issues.push("founding year claim")
	}
	if (/\b(?:100\s*%\s+)?satisfaction\s+guarantee(?:d)?\b/i.test(text)) {
		issues.push("satisfaction guarantee")
	}
	if (/\b(?:fast(?:est)?|quick)\s+response(?:\s+times?)?\b/i.test(text)) {
		issues.push("unverified response-time claim")
	}
	// CSLB #1087260 covers C-36 Plumbing and C-42 Sanitation System; a claim
	// naming only C-42 understates the license, and there is no Georgia license.
	if (/\b(?:state )?licen[cs]e(?:d)? (?:for|in) (?:GA|Georgia)\b/i.test(text)) {
		issues.push("incomplete license claim")
	}
	for (const rawLine of text.split("\n")) {
		const line = rawLine.replace(/\*\*|__/g, "")
		if (
			/\bC-42\b/.test(line) &&
			!/\bC-36\b/.test(line) &&
			/\blicen[cs]|classification/i.test(line) &&
			/\b(?:we|our|us|Wade's|Wade’s)\b|^\s*(?:[-*]\s*)?(?:Licensed Contractor|Contractor License):/i.test(
				line,
			)
		) {
			issues.push("incomplete license claim")
		}
	}
	const unbolded = text.replace(/\*\*|__/g, "")
	if (septicPumpingOffer.some((pattern) => pattern.test(unbolded))) {
		issues.push("septic pumping offer")
	}
	for (const rawLine of text.split("\n")) {
		const line = rawLine.replace(/\*\*|__/g, "")
		if (
			!/\b(?:Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?|weekends?|business hours|office hours)\b/i.test(
				line,
			)
		)
			continue
		const times = [
			...line.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?\b/gi),
		]
		const ranges = [
			...line.matchAll(
				/\b(\d{1,2})(?::(\d{2}))?\s*(?:[ap]\.?m\.?)?\s*(?:to|through|[-–])\s*(\d{1,2})(?::(\d{2}))?\s*(?:[ap]\.?m\.?)?/gi,
			),
		]
		if (
			times.length === 0 &&
			ranges.length === 0 &&
			!/\b(?:hours|open|available|availability|closed)\b/i.test(line)
		)
			continue
		if (
			times.some(
				([, hour, minute, period]) =>
					!(
						Number(minute ?? 0) === 0 &&
						((Number(hour) === 9 && period.toLowerCase() === "a") ||
							(Number(hour) === 5 && period.toLowerCase() === "p"))
					),
			)
		)
			issues.push("hours outside 9:00 AM to 5:00 PM")
		if (
			ranges.some(
				([, start, startMinute, end, endMinute]) =>
					Number(start) !== 9 ||
					![5, 17].includes(Number(end)) ||
					Number(startMinute ?? 0) !== 0 ||
					Number(endMinute ?? 0) !== 0,
			)
		) {
			issues.push("hours outside 9:00 AM to 5:00 PM")
		}
		const day = "(?:Sat(?:urday)?|Sun(?:day)?|weekends?)"
		const closedDays = new RegExp(
			`(?:closed\\s+(?:on\\s+)?${day}(?:\\s*(?:and|,|&)\\s*${day})?|${day}(?:\\s*(?:and|,|&)\\s*${day})?\\s*:?\\s*closed)`,
			"gi",
		)
		if (
			/\b(?:Sat(?:urday)?|Sun(?:day)?|weekends?)\b/i.test(
				line.replace(closedDays, ""),
			)
		) {
			issues.push("weekend availability without a closed notice")
		}
	}
	return [...new Set(issues)]
}
