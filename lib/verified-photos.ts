/**
 * Real Wade photography only. Stock, AI, and illustrated files never render
 * as page photos. Small native files stay at or below their pixel size.
 */

export type PhotoRole = "hero" | "card" | "detail"

export type PhotoContext = {
	category?: string
	slug?: string
	title?: string
	role?: PhotoRole
}

export type NativePhotoSize = {
	width: number
	height: number
}

const MIN_FILL_WIDTH = 640

export const VERIFIED_PHOTOS = {
	valve: "/images/work/precision-valve-installation.webp",
	commercial: "/images/work/commercial-plumbing-installation.webp",
	construction: "/images/work/new-construction-rough-in.webp",
	drain: "/images/work/drain-cleaning-equipment.webp",
	waterHeater: "/images/work/water-heater-installation.webp",
	tankless: "/images/work/tankless-water-heater-installation.webp",
	septicHero: "/images/work/engineered-septic-hero.webp",
	septicWall: "/images/work/engineered-retaining-wall.webp",
	septicPanel: "/images/work/advanced-septic-control-panel.webp",
	excavation: "/images/work/multi-tank-excavation.webp",
	completedTanks: "/images/work/completed-multi-tank.webp",
	redwoods: "/images/locations/santa-cruz-redwoods.webp",
	river: "/images/locations/river-and-redwoods.webp",
	crew: "/images/team/wades-team.webp",
	byronWorking: "/images/team/byron-working.webp",
	byronPortrait: "/images/team/byron-wade.webp",
	dave: "/images/team/dave.webp",
	drainClearing: "/images/services/drain-clearing.webp",
	commercialService: "/images/services/commercial-plumbing.webp",
	waterHeaterService: "/images/services/water-heater-service.webp",
} as const

const NATIVE_SIZE: Record<string, NativePhotoSize> = {
	[VERIFIED_PHOTOS.valve]: { width: 768, height: 1024 },
	[VERIFIED_PHOTOS.commercial]: { width: 768, height: 1024 },
	[VERIFIED_PHOTOS.construction]: { width: 960, height: 720 },
	[VERIFIED_PHOTOS.drain]: { width: 768, height: 1024 },
	[VERIFIED_PHOTOS.waterHeater]: { width: 768, height: 1024 },
	[VERIFIED_PHOTOS.tankless]: { width: 768, height: 1024 },
	[VERIFIED_PHOTOS.septicHero]: { width: 750, height: 1000 },
	[VERIFIED_PHOTOS.septicWall]: { width: 640, height: 853 },
	[VERIFIED_PHOTOS.septicPanel]: { width: 640, height: 853 },
	[VERIFIED_PHOTOS.excavation]: { width: 360, height: 480 },
	[VERIFIED_PHOTOS.completedTanks]: { width: 480, height: 360 },
	[VERIFIED_PHOTOS.redwoods]: { width: 1000, height: 750 },
	[VERIFIED_PHOTOS.river]: { width: 1200, height: 828 },
	[VERIFIED_PHOTOS.crew]: { width: 1200, height: 900 },
	[VERIFIED_PHOTOS.byronWorking]: { width: 1200, height: 900 },
	[VERIFIED_PHOTOS.byronPortrait]: { width: 445, height: 444 },
	[VERIFIED_PHOTOS.dave]: { width: 640, height: 800 },
	[VERIFIED_PHOTOS.drainClearing]: { width: 828, height: 621 },
	[VERIFIED_PHOTOS.commercialService]: { width: 640, height: 427 },
	[VERIFIED_PHOTOS.waterHeaterService]: { width: 828, height: 621 },
}

const PLUMBING_LARGE = [
	VERIFIED_PHOTOS.valve,
	VERIFIED_PHOTOS.construction,
	VERIFIED_PHOTOS.drain,
	VERIFIED_PHOTOS.waterHeater,
] as const

const SEPTIC_LARGE = [
	VERIFIED_PHOTOS.septicHero,
	VERIFIED_PHOTOS.septicWall,
	VERIFIED_PHOTOS.septicPanel,
] as const

const LOCATION_LARGE = [
	VERIFIED_PHOTOS.redwoods,
	VERIFIED_PHOTOS.river,
] as const

const SMALL_DETAIL_ONLY = new Set<string>([
	VERIFIED_PHOTOS.excavation,
	VERIFIED_PHOTOS.completedTanks,
	VERIFIED_PHOTOS.byronPortrait,
])

export const VERIFIED_PHOTO_ALTS: Record<string, string> = {
	[VERIFIED_PHOTOS.valve]:
		"Precision valve installation on a Santa Cruz County plumbing job",
	[VERIFIED_PHOTOS.commercial]:
		"Commercial plumbing installation on a Santa Cruz County job",
	[VERIFIED_PHOTOS.construction]:
		"New construction plumbing rough-in in a Santa Cruz County home",
	[VERIFIED_PHOTOS.drain]:
		"Drain cleaning equipment on a Santa Cruz County service call",
	[VERIFIED_PHOTOS.waterHeater]:
		"Water heater installation on a Santa Cruz County residential job",
	[VERIFIED_PHOTOS.tankless]:
		"Tankless water heater installation on a residential plumbing wall",
	[VERIFIED_PHOTOS.septicHero]:
		"Engineered septic installation on a Santa Cruz County hillside",
	[VERIFIED_PHOTOS.septicWall]:
		"Engineered septic retaining wall and control panel in Santa Cruz County",
	[VERIFIED_PHOTOS.septicPanel]:
		"Advanced septic control panel and system access points",
	[VERIFIED_PHOTOS.excavation]:
		"Multi-tank septic excavation on a Santa Cruz County hillside lot",
	[VERIFIED_PHOTOS.completedTanks]:
		"Completed multi-tank septic installation with tank lids at grade",
	[VERIFIED_PHOTOS.redwoods]:
		"Coastal redwoods in the Santa Cruz County service area",
	[VERIFIED_PHOTOS.river]: "River and redwoods in Santa Cruz County",
	[VERIFIED_PHOTOS.crew]: "Wade's Plumbing & Septic crew",
	[VERIFIED_PHOTOS.byronWorking]:
		"Byron Wade on a Santa Cruz County plumbing job",
	[VERIFIED_PHOTOS.byronPortrait]:
		"Byron Wade, owner of Wade's Plumbing & Septic",
	[VERIFIED_PHOTOS.dave]: "Dave on the Wade's Plumbing & Septic crew",
	[VERIFIED_PHOTOS.drainClearing]:
		"Drain clearing equipment used on Santa Cruz County service calls",
	[VERIFIED_PHOTOS.commercialService]:
		"Commercial plumbing work in Santa Cruz County",
	[VERIFIED_PHOTOS.waterHeaterService]:
		"Water heater service on a Santa Cruz County job",
}

const PHOTO_KEYWORDS: Record<string, string[]> = {
	[VERIFIED_PHOTOS.valve]: ["valve", "piping", "copper", "supply", "precision"],
	[VERIFIED_PHOTOS.commercial]: ["commercial"],
	[VERIFIED_PHOTOS.construction]: ["rough-in", "construction", "rough in"],
	[VERIFIED_PHOTOS.drain]: ["drain", "jet", "sewer", "camera", "equipment"],
	[VERIFIED_PHOTOS.waterHeater]: ["water heater"],
	[VERIFIED_PHOTOS.tankless]: ["tankless"],
	[VERIFIED_PHOTOS.septicHero]: ["septic", "hillside", "engineered"],
	[VERIFIED_PHOTOS.septicWall]: ["retaining", "wall"],
	[VERIFIED_PHOTOS.septicPanel]: ["control panel", "treatment", "access"],
	[VERIFIED_PHOTOS.excavation]: ["excavation"],
	[VERIFIED_PHOTOS.completedTanks]: ["tank", "completed", "lid", "backfill"],
	[VERIFIED_PHOTOS.redwoods]: ["redwood", "coastal", "santa cruz"],
	[VERIFIED_PHOTOS.river]: ["river", "redwood"],
	[VERIFIED_PHOTOS.crew]: ["crew", "team"],
	[VERIFIED_PHOTOS.byronWorking]: ["byron"],
	[VERIFIED_PHOTOS.byronPortrait]: ["byron"],
	[VERIFIED_PHOTOS.dave]: ["dave"],
	[VERIFIED_PHOTOS.drainClearing]: ["drain"],
	[VERIFIED_PHOTOS.commercialService]: ["commercial"],
	[VERIFIED_PHOTOS.waterHeaterService]: ["water heater"],
}

const STOCK_ALT_SNIPPETS = [
	"warning sign",
	"wooden post",
	"dual-flush",
	"chrome bathroom faucet",
	"chrome shower faucet",
	"storm drain covered",
	"psi and kpa",
	"radiant floor",
	"illustration of hands",
	"exploded diagram",
	"blue sediment",
	"one-piece toilet",
	"fiberglass treatment tank being lowered",
	"corrugated drainage",
	"brazing a copper",
	"tree roots pulled",
	"freestanding tub",
	"hazard warning",
	"weathered drain cover",
	"metal drainpipe",
	"stacked concrete pipes",
	"plumber installing steel pipes",
	"leaking water pipe",
	"water flowing from a bathroom faucet",
	"treated wastewater warning",
	"outdoor plumbing pipe system",
	"bathroom with toilet and sink",
	"bathroom toilet and sink",
	"san francisco",
] as const

export function photoAlt(src: string): string | undefined {
	return VERIFIED_PHOTO_ALTS[stripSizeSuffix(normalizePhotoPath(src))]
}

export function looksLikeStockPhotoAlt(alt: string) {
	const hay = alt.trim().toLowerCase()
	if (!hay) return false
	return STOCK_ALT_SNIPPETS.some((snippet) => hay.includes(snippet))
}

export function altMatchesVerifiedPhoto(src: string, alt: string) {
	const path = stripSizeSuffix(normalizePhotoPath(src))
	const canonical = VERIFIED_PHOTO_ALTS[path]
	if (!canonical) return true
	const trimmed = alt.trim()
	if (!trimmed) return false
	if (looksLikeStockPhotoAlt(trimmed)) return false
	if (path === VERIFIED_PHOTOS.redwoods || path === VERIFIED_PHOTOS.river) {
		return trimmed.length >= 24
	}
	const keywords = PHOTO_KEYWORDS[path] ?? []
	const hay = trimmed.toLowerCase()
	return keywords.some((keyword) => hay.includes(keyword))
}

const PHOTO_PATH_RE = /\/images\/[A-Za-z0-9_./-]+\.(?:webp|avif|jpe?g|png)/gi

function normalizePhotoPath(src: string) {
	const trimmed = src.trim()
	if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
		try {
			return new URL(trimmed).pathname
		} catch {
			return trimmed
		}
	}
	return trimmed
}

function stripSizeSuffix(src: string) {
	return src.replace(
		/-(?:640|828|1200|1600|mobile|portrait)(?=\.(?:webp|avif)$)/i,
		"",
	)
}

export function nativePhotoSize(src: string): NativePhotoSize | undefined {
	const path = stripSizeSuffix(normalizePhotoPath(src))
	return NATIVE_SIZE[path]
}

export function isUnverifiedPhoto(src: string | undefined): boolean {
	if (!src) return false
	const path = normalizePhotoPath(src).toLowerCase()
	return (
		path.includes("/images/wordpress/") ||
		/(^|\/)ai-/.test(path) ||
		path.includes("santa-cruz-plumber") ||
		path.includes("septic-pumping-illustration")
	)
}

export function isDetailOnlyPhoto(src: string): boolean {
	const path = stripSizeSuffix(normalizePhotoPath(src))
	if (SMALL_DETAIL_ONLY.has(path)) return true
	const size = NATIVE_SIZE[path]
	return Boolean(size && size.width < MIN_FILL_WIDTH)
}

function hashKey(value: string) {
	let hash = 0
	for (let index = 0; index < value.length; index += 1) {
		hash = (hash * 31 + value.charCodeAt(index)) | 0
	}
	return Math.abs(hash)
}

function pick<T extends readonly string[]>(pool: T, key: string): T[number] {
	return pool[hashKey(key) % pool.length] ?? pool[0]
}

function topicKey(context: PhotoContext) {
	return [context.slug, context.title, context.category]
		.filter(Boolean)
		.join(":")
}

function defaultForCategory(context: PhotoContext) {
	const haystack =
		`${context.category ?? ""} ${context.slug ?? ""} ${context.title ?? ""}`.toLowerCase()
	if (/\bseptic|leach|drainfield|perc\b/.test(haystack)) {
		return pick(SEPTIC_LARGE, topicKey(context))
	}
	if (/\bcommercial|grease|backflow\b/.test(haystack)) {
		return VERIFIED_PHOTOS.commercial
	}
	if (/\bheater|tankless\b/.test(haystack)) {
		return /\btankless\b/.test(haystack)
			? VERIFIED_PHOTOS.tankless
			: VERIFIED_PHOTOS.waterHeater
	}
	if (/\bdrain|hydro|jet|sewer|clog\b/.test(haystack)) {
		return VERIFIED_PHOTOS.drain
	}
	if (/\bconstruction|rough-?in\b/.test(haystack)) {
		return VERIFIED_PHOTOS.construction
	}
	if (/\bservice-area|town|location|santa cruz\b/.test(haystack)) {
		return pick(LOCATION_LARGE, topicKey(context))
	}
	return pick(PLUMBING_LARGE, topicKey(context) || "plumbing")
}

function photoFromFilename(src: string, context: PhotoContext) {
	const name = normalizePhotoPath(src).toLowerCase()
	if (
		name.includes("ai-engineered") ||
		name.includes("septic") ||
		name.includes("leach") ||
		name.includes("drainfield") ||
		name.includes("drain-field") ||
		name.includes("img-2109") ||
		name.includes("four-beige-tanks") ||
		name.includes("warning-sign-against-swimming") ||
		name.includes("reflective-lake")
	) {
		return pick(SEPTIC_LARGE, `${topicKey(context)}:${name}`)
	}
	if (
		name.includes("tankless") ||
		name.includes("img-0503") ||
		name.includes("water-heater")
	) {
		return name.includes("tankless")
			? VERIFIED_PHOTOS.tankless
			: VERIFIED_PHOTOS.waterHeater
	}
	if (
		name.includes("drain") ||
		name.includes("hydro") ||
		name.includes("jet") ||
		name.includes("sewer") ||
		name.includes("clog") ||
		name.includes("storm") ||
		name.includes("metal-drainpipe")
	) {
		return VERIFIED_PHOTOS.drain
	}
	if (
		name.includes("industrial") ||
		name.includes("commercial") ||
		name.includes("grease") ||
		name.includes("pressure-gauge") ||
		name.includes("machinery")
	) {
		return VERIFIED_PHOTOS.commercial
	}
	if (
		name.includes("construction") ||
		name.includes("rough-in") ||
		name.includes("steel-pipes")
	) {
		return VERIFIED_PHOTOS.construction
	}
	if (
		name.includes("leak") ||
		name.includes("pipe") ||
		name.includes("faucet") ||
		name.includes("shower") ||
		name.includes("toilet") ||
		name.includes("sink") ||
		name.includes("bathroom") ||
		name.includes("fixture")
	) {
		return VERIFIED_PHOTOS.valve
	}
	if (
		name.includes("santa-cruz-plumber") ||
		name.includes("redwood") ||
		name.includes("location")
	) {
		return pick(LOCATION_LARGE, `${topicKey(context)}:${name}`)
	}
	return defaultForCategory(context)
}

export function resolveVerifiedPhoto(
	src: string | undefined,
	context: PhotoContext = {},
): string {
	const role = context.role ?? "card"
	if (!src) return defaultForCategory(context)

	const path = stripSizeSuffix(normalizePhotoPath(src))
	if (isUnverifiedPhoto(path)) {
		return photoFromFilename(path, context)
	}

	if (role !== "detail" && isDetailOnlyPhoto(path)) {
		return defaultForCategory({
			...context,
			category: context.category ?? "Septic",
		})
	}

	return path
}

export function replaceUnverifiedPhotoUrls(
	text: string,
	context: PhotoContext = {},
): string {
	return text.replace(PHOTO_PATH_RE, (src) =>
		resolveVerifiedPhoto(src, { ...context, role: context.role ?? "detail" }),
	)
}

/** Large, fill-safe job photos for interior galleries (never the small tank shots). */
export const templateWorkGallery = [
	{
		src: VERIFIED_PHOTOS.septicWall,
		alt: "Engineered septic retaining wall and control panel in Santa Cruz County",
		caption: "Engineered retaining wall and control panel",
		width: NATIVE_SIZE[VERIFIED_PHOTOS.septicWall]!.width,
		height: NATIVE_SIZE[VERIFIED_PHOTOS.septicWall]!.height,
	},
	{
		src: VERIFIED_PHOTOS.septicPanel,
		alt: "Advanced septic control panel and system access points",
		caption: "Advanced septic control system",
		width: NATIVE_SIZE[VERIFIED_PHOTOS.septicPanel]!.width,
		height: NATIVE_SIZE[VERIFIED_PHOTOS.septicPanel]!.height,
	},
	{
		src: VERIFIED_PHOTOS.valve,
		alt: "Precision valve installation on a Santa Cruz County plumbing job",
		caption: "Precision valve installation",
		width: NATIVE_SIZE[VERIFIED_PHOTOS.valve]!.width,
		height: NATIVE_SIZE[VERIFIED_PHOTOS.valve]!.height,
	},
	{
		src: VERIFIED_PHOTOS.septicHero,
		alt: "Engineered septic installation on a Santa Cruz County hillside",
		caption: "Engineered septic installation",
		width: NATIVE_SIZE[VERIFIED_PHOTOS.septicHero]!.width,
		height: NATIVE_SIZE[VERIFIED_PHOTOS.septicHero]!.height,
	},
	{
		src: VERIFIED_PHOTOS.drain,
		alt: "Drain cleaning equipment on a Santa Cruz County service call",
		caption: "Drain cleaning equipment",
		width: NATIVE_SIZE[VERIFIED_PHOTOS.drain]!.width,
		height: NATIVE_SIZE[VERIFIED_PHOTOS.drain]!.height,
	},
] as const
