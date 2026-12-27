import { siteConfig } from "../../lib/site"

/** Uncompressed JSON-LD script contents on the homepage. Inner JSON only. */
export const HOMEPAGE_JSON_LD_BUDGET_BYTES = 15 * 1024

/** Schema.org openingHours string that matches Monday to Friday, 9:00 AM to 5:00 PM. */
export const EXPECTED_OPENING_HOURS = "Mo-Fr 09:00-17:00"

export const canonicalBusinessId = `${siteConfig.url}/#business`
export const canonicalWebsiteId = `${siteConfig.url}/#website`
export const canonicalOfferCatalogId = `${siteConfig.url}/#offer-catalog`
export const canonicalCountyId = `${siteConfig.url}/#santa-cruz-county`
export const canonicalFounderPersonId = `${siteConfig.url}/#byron-wade`

/** Sitewide @ids that every page may point at without repeating the full node. */
export const knownGlobalJsonLdIds = new Set([
	canonicalBusinessId,
	canonicalWebsiteId,
	canonicalOfferCatalogId,
	canonicalCountyId,
	canonicalFounderPersonId,
	`${siteConfig.url}/#services`,
])

/** Schema.org types this site is allowed to emit. */
export const allowedJsonLdTypes = new Set([
	"AboutPage",
	"AdministrativeArea",
	"ContactPage",
	"Answer",
	"Article",
	"BlogPosting",
	"Brand",
	"BreadcrumbList",
	"Clip",
	"CollectionPage",
	"ContactPoint",
	"DefinedTerm",
	"DefinedTermSet",
	"EducationalOccupationalCredential",
	"FAQPage",
	"GeoCoordinates",
	"GovernmentOrganization",
	"HomeAndConstructionBusiness",
	"ImageObject",
	"ItemList",
	"ListItem",
	"LocalBusiness",
	"Offer",
	"OfferCatalog",
	"OpeningHoursSpecification",
	"Organization",
	"Person",
	"Place",
	"Plumber",
	"PostalAddress",
	"PropertyValue",
	"Question",
	"Service",
	"ServiceChannel",
	"SpeakableSpecification",
	"Thing",
	"VideoObject",
	"WebPage",
	"WebSite",
])

export type JsonLdNode = Record<string, unknown>

function schemaTypes(value: unknown) {
	if (typeof value === "string") return [value]
	if (Array.isArray(value))
		return value.filter((entry): entry is string => typeof entry === "string")
	return []
}

export function collectJsonLdNodes(data: unknown): JsonLdNode[] {
	const nodes: JsonLdNode[] = []

	function visit(value: unknown) {
		if (Array.isArray(value)) {
			value.forEach(visit)
			return
		}
		if (!value || typeof value !== "object") return
		const record = value as JsonLdNode
		if (record["@graph"]) visit(record["@graph"])
		if (record["@type"]) nodes.push(record)
		for (const child of Object.values(record)) visit(child)
	}

	visit(data)
	return nodes
}

export function jsonLdTypeIssues(data: unknown, source = "$"): string[] {
	const issues: string[] = []
	for (const node of collectJsonLdNodes(data)) {
		for (const type of schemaTypes(node["@type"])) {
			if (!allowedJsonLdTypes.has(type))
				issues.push(`${source}: unsupported schema.org type ${type}`)
		}
	}
	return issues
}

export function jsonLdScriptBytes(html: string): number {
	let total = 0
	const pattern =
		/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
	for (const match of html.matchAll(pattern)) {
		total += Buffer.byteLength(match[1] ?? "", "utf8")
	}
	return total
}

export function jsonLdPayloadBytes(data: unknown): number {
	return Buffer.byteLength(JSON.stringify(data), "utf8")
}

export function parseJsonLdScripts(html: string): unknown[] {
	const blocks: unknown[] = []
	const pattern =
		/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
	for (const match of html.matchAll(pattern)) {
		const raw = match[1]
			?.replace(/&lt;/g, "<")
			.replace(/&gt;/g, ">")
			.replace(/&amp;/g, "&")
			.replace(/&quot;/g, '"')
			.trim()
		if (!raw) continue
		try {
			blocks.push(JSON.parse(raw))
		} catch {
			blocks.push({ __parseError: true, raw })
		}
	}
	return blocks
}

export const advertisedQuoteFormCopy =
	/\bquote form\b|\buse the form\b|\brequest a free quote online\b/i

const bannedBookingTypes = new Set([
	"QuoteAction",
	"ReserveAction",
	"OrderAction",
	"BuyAction",
])

/**
 * Production hides the quote form when email delivery is not configured.
 * Schema must not advertise a form, OrderAction, or other booking widget.
 */
export function jsonLdQuoteFormIssues(data: unknown, source = "$"): string[] {
	const issues: string[] = []

	function visit(value: unknown, here: string) {
		if (Array.isArray(value)) {
			value.forEach((item, index) => visit(item, `${here}[${index}]`))
			return
		}
		if (value && typeof value === "object") {
			const record = value as JsonLdNode
			if ("potentialAction" in record)
				issues.push(
					`${here}: potentialAction is not published (no online booking form)`,
				)
			for (const type of schemaTypes(record["@type"])) {
				if (bannedBookingTypes.has(type))
					issues.push(`${here}: banned booking type ${type}`)
			}
			for (const [key, child] of Object.entries(record))
				visit(child, `${here}.${key}`)
			return
		}
		if (typeof value === "string" && advertisedQuoteFormCopy.test(value))
			issues.push(`${here}: copy advertises a quote form that is not shown`)
	}

	visit(data, source)
	return [...new Set(issues)]
}

export function jsonLdParseIssues(blocks: unknown[], source: string): string[] {
	const issues: string[] = []
	const parsed: unknown[] = []
	for (const [index, block] of blocks.entries()) {
		if (
			block &&
			typeof block === "object" &&
			"__parseError" in (block as JsonLdNode)
		)
			issues.push(`${source}: JSON-LD block ${index} does not parse`)
		else {
			parsed.push(block)
			issues.push(...jsonLdTypeIssues(block, `${source}[${index}]`))
			issues.push(...jsonLdRequiredFieldIssues(block, `${source}[${index}]`))
			issues.push(...jsonLdQuoteFormIssues(block, `${source}[${index}]`))
		}
	}
	const nodes = parsed.flatMap((block) => collectJsonLdNodes(block))
	issues.push(...jsonLdIdConflictIssues(nodes, source))
	issues.push(...jsonLdOpeningHoursIssues(nodes, source))
	issues.push(...jsonLdArticleIdentityIssues(nodes, source))
	issues.push(...jsonLdBrokenSamePageIdIssues(nodes, source))
	return issues
}

function nodeId(node: JsonLdNode) {
	return typeof node["@id"] === "string" ? node["@id"] : ""
}

function refId(value: unknown) {
	if (typeof value === "string") return value
	if (value && typeof value === "object" && !Array.isArray(value)) {
		const id = (value as JsonLdNode)["@id"]
		return typeof id === "string" ? id : ""
	}
	return ""
}

function isReferenceOnly(value: unknown) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false
	const record = value as JsonLdNode
	return typeof record["@id"] === "string" && !record["@type"]
}

const weekendDays = new Set(["Saturday", "Sunday", "Sa", "Su"])

function listedDays(value: unknown): string[] {
	if (typeof value === "string") return [value]
	if (Array.isArray(value))
		return value.filter((entry): entry is string => typeof entry === "string")
	return []
}

/**
 * openingHours must be weekday 9 to 5 only. Weekend specs and extra windows
 * are not published because Wade's is not a 24/7 or weekend shop.
 */
export function jsonLdOpeningHoursIssues(
	nodes: JsonLdNode[],
	source = "$",
): string[] {
	const issues: string[] = []
	for (const node of nodes) {
		if (typeof node.openingHours === "string") {
			if (node.openingHours !== EXPECTED_OPENING_HOURS)
				issues.push(
					`${source}: openingHours ${node.openingHours} (expected ${EXPECTED_OPENING_HOURS})`,
				)
		} else if (Array.isArray(node.openingHours)) {
			for (const entry of node.openingHours) {
				if (entry !== EXPECTED_OPENING_HOURS)
					issues.push(
						`${source}: openingHours ${String(entry)} (expected ${EXPECTED_OPENING_HOURS})`,
					)
			}
		}
		const specs = [
			...(Array.isArray(node.openingHoursSpecification)
				? node.openingHoursSpecification
				: node.openingHoursSpecification
					? [node.openingHoursSpecification]
					: []),
			...(schemaTypes(node["@type"]).includes("OpeningHoursSpecification")
				? [node]
				: []),
		]
		for (const spec of specs) {
			if (!spec || typeof spec !== "object") continue
			const hours = spec as JsonLdNode
			if (hours.opens && hours.opens !== "09:00")
				issues.push(
					`${source}: openingHoursSpecification.opens ${String(hours.opens)}`,
				)
			if (hours.closes && hours.closes !== "17:00")
				issues.push(
					`${source}: openingHoursSpecification.closes ${String(hours.closes)}`,
				)
			for (const day of listedDays(hours.dayOfWeek)) {
				if (weekendDays.has(day))
					issues.push(`${source}: openingHoursSpecification includes ${day}`)
			}
		}
	}
	return issues
}

/**
 * BlogPosting / Article author and publisher must be the single Plumber
 * LocalBusiness @id, not a second Organization node.
 */
export function jsonLdArticleIdentityIssues(
	nodes: JsonLdNode[],
	source = "$",
): string[] {
	const issues: string[] = []
	for (const node of nodes) {
		const types = schemaTypes(node["@type"])
		if (!types.includes("BlogPosting") && !types.includes("Article")) continue
		for (const field of ["author", "publisher"] as const) {
			const id = refId(node[field])
			if (id !== canonicalBusinessId)
				issues.push(
					`${source}: ${types.join("|")} ${field} ${id || "(missing)"} is not ${canonicalBusinessId}`,
				)
		}
	}
	return issues
}

function pageUrlFromSource(source: string) {
	if (source.startsWith(siteConfig.url))
		return source.replace(/\[.*$/, "").replace(/\/$/, "") || siteConfig.url
	if (source.startsWith("/")) {
		const pathname = source.replace(/\[.*$/, "")
		return pathname === "/" ? siteConfig.url : `${siteConfig.url}${pathname}`
	}
	return null
}

/**
 * `{ "@id" }` pointers to a fragment on this page must match a typed node.
 * Sitewide IDs (/#business, /#website, catalog, county) may be referenced
 * without repeating the full node. Cross-page Place pointers are allowed.
 */
export function jsonLdBrokenSamePageIdIssues(
	nodes: JsonLdNode[],
	source = "$",
): string[] {
	const pageUrl = pageUrlFromSource(source)
	if (!pageUrl) return []

	const defined = new Set(
		nodes.flatMap((node) => {
			const id = nodeId(node)
			if (!id || schemaTypes(node["@type"]).length === 0) return []
			return [id]
		}),
	)

	const issues: string[] = []

	function visit(value: unknown) {
		if (Array.isArray(value)) {
			value.forEach(visit)
			return
		}
		if (!value || typeof value !== "object") return
		const record = value as JsonLdNode
		if (isReferenceOnly(record)) {
			const id = record["@id"] as string
			if (knownGlobalJsonLdIds.has(id)) return
			if (!id.startsWith(`${pageUrl}#`)) return
			if (!defined.has(id)) issues.push(`${source}: unresolved @id ${id}`)
			return
		}
		for (const child of Object.values(record)) visit(child)
	}

	for (const node of nodes) visit(node)
	return [...new Set(issues)]
}

/**
 * Schema.org families that may share an @id on this site. Plumber is a
 * LocalBusiness is an Organization, so author/publisher Organization nodes
 * may reuse /#business. Place and AdministrativeArea are geographic. Article
 * and BlogPosting are the same post.
 */
const jsonLdIdFamilies: Record<string, string> = {
	Organization: "business",
	LocalBusiness: "business",
	HomeAndConstructionBusiness: "business",
	Plumber: "business",
	Place: "place",
	AdministrativeArea: "place",
	Article: "article",
	BlogPosting: "article",
	Service: "service",
	WebSite: "website",
	WebPage: "webpage",
	AboutPage: "webpage",
	ContactPage: "webpage",
	FAQPage: "faq",
	BreadcrumbList: "breadcrumb",
	ItemList: "list",
	OfferCatalog: "catalog",
	DefinedTermSet: "terms",
	DefinedTerm: "term",
	VideoObject: "video",
	Clip: "clip",
	Person: "person",
}

function jsonLdIdFamily(type: string) {
	return jsonLdIdFamilies[type] ?? type
}

const jsonLdIdScalarKeys = [
	"name",
	"url",
	"telephone",
	"headline",
	"email",
] as const

/**
 * Typed nodes that reuse an @id must describe the same entity. Reference-only
 * `{ "@id": "..." }` pointers are ignored. Duplicate Place expansions with the
 * same name/url are allowed (LocalBusiness and Service both list towns).
 */
export function jsonLdIdConflictIssues(
	nodes: JsonLdNode[],
	source = "$",
): string[] {
	const byId = new Map<string, JsonLdNode[]>()
	for (const node of nodes) {
		const id = node["@id"]
		if (typeof id !== "string" || !id.trim()) continue
		if (schemaTypes(node["@type"]).length === 0) continue
		const group = byId.get(id)
		if (group) group.push(node)
		else byId.set(id, [node])
	}

	const issues: string[] = []
	for (const [id, group] of byId) {
		const families = new Set<string>()
		for (const node of group) {
			for (const type of schemaTypes(node["@type"]))
				families.add(jsonLdIdFamily(type))
		}
		if (families.size > 1) {
			issues.push(
				`${source}: @id ${id} mixes types ${[...families].sort().join(", ")}`,
			)
		}
		for (const key of jsonLdIdScalarKeys) {
			const values = [
				...new Set(
					group.flatMap((node) => {
						const value = node[key]
						return typeof value === "string" && value.trim()
							? [value.trim()]
							: []
					}),
				),
			].sort()
			if (values.length > 1)
				issues.push(
					`${source}: @id ${id} has conflicting ${key}: ${values.join(" | ")}`,
				)
		}
	}
	return issues
}

/**
 * Expand `{ "@id" }` areaServed pointers against Place / AdministrativeArea
 * nodes already in the page graph (the sitewide Plumber node).
 */
export function resolveJsonLdAreaNames(
	areas: unknown,
	scope: JsonLdNode[],
): string[] {
	const byId = new Map<string, JsonLdNode>()
	for (const node of scope) {
		if (typeof node["@id"] === "string") byId.set(node["@id"], node)
	}
	if (!Array.isArray(areas)) return []
	return areas.flatMap((area) => {
		if (!area || typeof area !== "object") return []
		const record = area as JsonLdNode
		const resolved =
			typeof record["@id"] === "string"
				? { ...byId.get(record["@id"]), ...record }
				: record
		return typeof resolved.name === "string" ? [resolved.name] : []
	})
}

/**
 * LocalBusiness.hasOfferCatalog may be the full catalog or `{ "@id" }`
 * pointing at a standalone OfferCatalog on the same page.
 */
export function resolveOfferCatalog(
	business: JsonLdNode,
	nodes: JsonLdNode[],
): unknown {
	const catalog = business.hasOfferCatalog
	if (catalog && typeof catalog === "object" && !Array.isArray(catalog)) {
		const record = catalog as JsonLdNode
		if (Array.isArray(record.itemListElement)) return record
		if (typeof record["@id"] === "string") {
			const resolved = nodes.find(
				(node) =>
					schemaTypes(node["@type"]).includes("OfferCatalog") &&
					node["@id"] === record["@id"],
			)
			if (resolved) return resolved
		}
	}
	return nodes.find((node) =>
		schemaTypes(node["@type"]).includes("OfferCatalog"),
	)
}

function hasField(node: JsonLdNode, key: string) {
	const value = node[key]
	if (typeof value === "string") return value.trim().length > 0
	if (typeof value === "number") return Number.isFinite(value)
	if (Array.isArray(value)) return value.length > 0
	return Boolean(value && typeof value === "object")
}

function isStandaloneService(node: JsonLdNode) {
	const id = typeof node["@id"] === "string" ? node["@id"] : ""
	return (
		id.endsWith("#service") ||
		hasField(node, "availableChannel") ||
		hasField(node, "hoursAvailable")
	)
}

/**
 * Required fields for the schema.org types this site publishes. Nested
 * Service nodes inside an OfferCatalog only need a name (the catalog is
 * the listing, not a bookable Service page).
 */
export function jsonLdRequiredFieldIssues(
	data: unknown,
	source = "$",
): string[] {
	const issues: string[] = []

	for (const node of collectJsonLdNodes(data)) {
		const types = schemaTypes(node["@type"])
		const here = `${source}:${types.join("|") || "node"}`

		if (types.includes("Plumber") || types.includes("LocalBusiness")) {
			for (const field of [
				"name",
				"telephone",
				"url",
				"address",
				"founder",
				"contactPoint",
			] as const) {
				if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
			}
			const founderId = refId(node.founder)
			if (founderId && founderId !== canonicalFounderPersonId)
				issues.push(
					`${here}: founder ${founderId} is not ${canonicalFounderPersonId}`,
				)
			const point = node.contactPoint
			if (point && typeof point === "object" && !Array.isArray(point)) {
				const contact = point as JsonLdNode
				for (const field of [
					"telephone",
					"email",
					"contactType",
					"hoursAvailable",
				] as const) {
					if (!hasField(contact, field))
						issues.push(`${here}: missing contactPoint.${field}`)
				}
			}
			const address = node.address
			if (address && typeof address === "object" && !Array.isArray(address)) {
				const addr = address as JsonLdNode
				for (const field of [
					"streetAddress",
					"addressLocality",
					"addressRegion",
					"postalCode",
				] as const) {
					if (!hasField(addr, field))
						issues.push(`${here}: missing address.${field}`)
				}
			}
		}

		if (types.includes("AboutPage")) {
			for (const field of [
				"name",
				"url",
				"about",
				"mainEntity",
				"mentions",
			] as const) {
				if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
			}
		}

		if (types.includes("CollectionPage")) {
			for (const field of ["name", "url"] as const) {
				if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
			}
			if (hasField(node, "mainEntity")) {
				const main = node.mainEntity
				const mainTypes =
					main && typeof main === "object" && !Array.isArray(main)
						? schemaTypes((main as JsonLdNode)["@type"])
						: []
				if (!mainTypes.includes("ItemList")) {
					issues.push(`${here}: mainEntity must be an ItemList`)
				} else {
					const items = (main as JsonLdNode).itemListElement
					if (!Array.isArray(items) || items.length === 0) {
						issues.push(`${here}: ItemList missing itemListElement`)
					}
				}
			}
		}

		if (types.includes("ContactPage")) {
			for (const field of ["name", "url", "about", "mainEntity"] as const) {
				if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
			}
			if ("contactPoint" in node) {
				issues.push(
					`${here}: contactPoint belongs on LocalBusiness, not ContactPage`,
				)
			}
		}

		if (types.includes("ContactPoint")) {
			for (const field of ["telephone", "contactType"] as const) {
				if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
			}
			if ("@id" in node) {
				issues.push(`${here}: ContactPoint must not have @id`)
			}
		}

		if (types.includes("Service")) {
			if (!hasField(node, "name")) issues.push(`${here}: missing name`)
			if (isStandaloneService(node)) {
				for (const field of [
					"provider",
					"areaServed",
					"description",
				] as const) {
					if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
				}
			}
		}

		if (types.includes("FAQPage")) {
			const main = node.mainEntity
			if (!Array.isArray(main) || main.length === 0) {
				issues.push(`${here}: missing mainEntity questions`)
			} else {
				main.forEach((item, index) => {
					if (!item || typeof item !== "object") {
						issues.push(`${here}.mainEntity[${index}]: not a Question`)
						return
					}
					const question = item as JsonLdNode
					if (!hasField(question, "name"))
						issues.push(`${here}.mainEntity[${index}]: missing name`)
					const answer = question.acceptedAnswer
					if (!answer || typeof answer !== "object") {
						issues.push(`${here}.mainEntity[${index}]: missing acceptedAnswer`)
						return
					}
					if (!hasField(answer as JsonLdNode, "text"))
						issues.push(
							`${here}.mainEntity[${index}]: missing acceptedAnswer.text`,
						)
				})
			}
		}

		if (types.includes("VideoObject")) {
			for (const field of [
				"name",
				"thumbnailUrl",
				"uploadDate",
				"duration",
			] as const) {
				if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
			}
		}

		if (types.includes("BlogPosting") || types.includes("Article")) {
			for (const field of [
				"@id",
				"headline",
				"image",
				"url",
				"datePublished",
				"dateModified",
				"author",
				"publisher",
			] as const) {
				if (!hasField(node, field)) issues.push(`${here}: missing ${field}`)
			}
			for (const field of ["datePublished", "dateModified"] as const) {
				const value = node[field]
				if (typeof value === "string" && !/^\d{4}-\d{2}-\d{2}$/.test(value))
					issues.push(`${here}: ${field} must be a calendar day`)
			}
		}

		if (types.includes("SpeakableSpecification")) {
			const selectors = node.cssSelector
			const list = Array.isArray(selectors)
				? selectors.filter(
						(entry): entry is string => typeof entry === "string",
					)
				: typeof selectors === "string"
					? [selectors]
					: []
			if (list.length === 0) issues.push(`${here}: missing cssSelector`)
		}

		if (types.includes("BreadcrumbList")) {
			const items = node.itemListElement
			if (!Array.isArray(items) || items.length === 0) {
				issues.push(`${here}: missing itemListElement`)
			} else {
				items.forEach((item, index) => {
					if (!item || typeof item !== "object") {
						issues.push(`${here}.itemListElement[${index}]: not a ListItem`)
						return
					}
					const entry = item as JsonLdNode
					if (typeof entry.position !== "number")
						issues.push(`${here}.itemListElement[${index}]: missing position`)
					if (!hasField(entry, "name"))
						issues.push(`${here}.itemListElement[${index}]: missing name`)
					if (!hasField(entry, "item") && !hasField(entry, "@id"))
						issues.push(`${here}.itemListElement[${index}]: missing item`)
				})
			}
		}
	}

	return issues
}

export type VisibleBreadcrumb = {
	name: string
	href: string | null
}

/**
 * BreadcrumbList names (and ancestor hrefs) must match the visible trail.
 * Pages with no breadcrumb nav (home) skip this check.
 */
export function breadcrumbJsonLdMatchIssues(
	nodes: JsonLdNode[],
	visible: VisibleBreadcrumb[],
	source: string,
	origin: string,
): string[] {
	if (visible.length === 0) return []
	const list = nodes.find((node) =>
		schemaTypes(node["@type"]).includes("BreadcrumbList"),
	)
	if (!list) return [`${source}: visible breadcrumbs without BreadcrumbList`]
	const items = Array.isArray(list.itemListElement) ? list.itemListElement : []
	const jsonNames = items.map((item) => {
		if (!item || typeof item !== "object") return ""
		const name = (item as JsonLdNode).name
		return typeof name === "string" ? name : ""
	})
	const visibleNames = visible.map((crumb) => crumb.name)
	if (
		jsonNames.length !== visibleNames.length ||
		jsonNames.some((name, index) => name !== visibleNames[index])
	) {
		return [
			`${source}: BreadcrumbList [${jsonNames.join(" > ")}] does not match visible [${visibleNames.join(" > ")}]`,
		]
	}
	const issues: string[] = []
	items.forEach((item, index) => {
		if (index === items.length - 1) return
		if (!item || typeof item !== "object") return
		const href = visible[index]?.href
		if (!href) {
			issues.push(`${source}: visible crumb ${index} is missing a link`)
			return
		}
		const listed = (item as JsonLdNode).item
		const listedUrl = typeof listed === "string" ? listed : ""
		let expectedPath = href
		try {
			expectedPath = new URL(href, origin).pathname
		} catch {
			// Keep the raw href when it is already a path.
		}
		let listedPath = listedUrl
		try {
			listedPath = listedUrl ? new URL(listedUrl).pathname : ""
		} catch {
			listedPath = listedUrl
		}
		if ((listedPath || "/") !== (expectedPath || "/"))
			issues.push(
				`${source}: breadcrumb ${index} item ${listedUrl} != visible ${href}`,
			)
	})
	return issues
}
