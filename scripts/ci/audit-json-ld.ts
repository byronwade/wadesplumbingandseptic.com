/**
 * Audit JSON-LD on every sitemap URL from a local (or live) origin.
 *
 *   BASE_URL=http://127.0.0.1:3000 npx tsx scripts/ci/audit-json-ld.ts
 */
import {
	areaServedDriftIssues,
	businessId,
	founderPersonId,
} from "../../lib/seo"
import { siteConfig } from "../../lib/site"
import {
	HOMEPAGE_JSON_LD_BUDGET_BYTES,
	collectJsonLdNodes,
	jsonLdParseIssues,
	jsonLdScriptBytes,
	parseJsonLdScripts,
	type JsonLdNode,
} from "./json-ld-validate"

const origin = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(
	/\/$/,
	"",
)

const SAMPLE_PATHS = [
	"/",
	"/expert-tips",
	"/service-offerings/septic-system-installation",
	"/contact",
]

function schemaTypes(value: unknown) {
	if (typeof value === "string") return [value]
	if (Array.isArray(value))
		return value.filter((entry): entry is string => typeof entry === "string")
	return []
}

function nodeHasType(node: JsonLdNode, type: string) {
	return schemaTypes(node["@type"]).includes(type)
}

function kb(bytes: number) {
	return `${(bytes / 1024).toFixed(1)} KB`
}

async function fetchText(pathname: string) {
	const response = await fetch(`${origin}${pathname}`, {
		headers: {
			"accept-encoding": "identity",
			"user-agent": "WadeJsonLdAudit/1",
		},
		redirect: "follow",
		signal: AbortSignal.timeout(30_000),
	})
	return { status: response.status, body: await response.text() }
}

function sitemapPaths(xml: string) {
	return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
		try {
			return new URL(match[1]!).pathname
		} catch {
			return match[1] ?? "/"
		}
	})
}

type PageAudit = {
	pathname: string
	status: number
	htmlBytes: number
	jsonLdBytes: number
	blockCount: number
	types: string[]
	issues: string[]
}

function auditHtml(pathname: string, body: string, status: number): PageAudit {
	const issues: string[] = []
	if (status !== 200) {
		return {
			pathname,
			status,
			htmlBytes: body.length,
			jsonLdBytes: 0,
			blockCount: 0,
			types: [],
			issues: [`HTTP ${status}`],
		}
	}

	const blocks = parseJsonLdScripts(body)
	issues.push(...jsonLdParseIssues(blocks, pathname))
	const nodes = blocks.flatMap((block) => collectJsonLdNodes(block))
	const types = [
		...new Set(nodes.flatMap((node) => schemaTypes(node["@type"]))),
	].sort()

	const plumbers = nodes.filter((node) => nodeHasType(node, "Plumber"))
	if (plumbers.length !== 1) {
		issues.push(
			`${pathname}: expected 1 Plumber node, found ${plumbers.length}`,
		)
	} else {
		const business = plumbers[0]!
		if (business["@id"] !== businessId)
			issues.push(`${pathname}: business @id ${String(business["@id"])}`)
		if (business.name !== siteConfig.name)
			issues.push(`${pathname}: name ${String(business.name)}`)
		if (business.telephone !== siteConfig.phoneE164)
			issues.push(`${pathname}: telephone ${String(business.telephone)}`)
		if (business.openingHours !== "Mo-Fr 09:00-17:00")
			issues.push(`${pathname}: hours ${String(business.openingHours)}`)
		const founder = business.founder as JsonLdNode | undefined
		if (founder?.["@id"] !== founderPersonId)
			issues.push(`${pathname}: founder ${String(founder?.["@id"])}`)
		const address = business.address as JsonLdNode | undefined
		if (address?.streetAddress !== siteConfig.address.street)
			issues.push(`${pathname}: street ${String(address?.streetAddress)}`)
		issues.push(
			...areaServedDriftIssues(business.areaServed).map(
				(issue) => `${pathname}: ${issue}`,
			),
		)
	}

	const organizations = nodes.filter(
		(node) =>
			nodeHasType(node, "Organization") &&
			typeof node["@id"] === "string" &&
			node["@id"] === businessId &&
			typeof node.name === "string" &&
			node.name !== siteConfig.name,
	)
	if (organizations.length)
		issues.push(
			`${pathname}: Organization @id reuses /#business with a different name`,
		)

	for (const node of nodes) {
		if (!nodeHasType(node, "FAQPage")) continue
		const questions = Array.isArray(node.mainEntity) ? node.mainEntity : []
		if (pathname === "/" && questions.length > 20)
			issues.push(
				`${pathname}: homepage FAQPage has ${questions.length} questions`,
			)
		if (questions.length > 80)
			issues.push(`${pathname}: FAQPage has ${questions.length} questions`)
	}

	for (const node of nodes) {
		if (!nodeHasType(node, "ItemList") && !nodeHasType(node, "OfferCatalog"))
			continue
		const items = Array.isArray(node.itemListElement)
			? node.itemListElement
			: []
		if (pathname === "/" && items.length > 8)
			issues.push(
				`${pathname}: ${String(node["@type"])} lists ${items.length} items`,
			)
	}

	const jsonLdBytes = jsonLdScriptBytes(body)
	if (pathname === "/" && jsonLdBytes > HOMEPAGE_JSON_LD_BUDGET_BYTES)
		issues.push(
			`${pathname}: JSON-LD is ${jsonLdBytes} bytes (budget ${HOMEPAGE_JSON_LD_BUDGET_BYTES})`,
		)

	return {
		pathname,
		status,
		htmlBytes: Buffer.byteLength(body, "utf8"),
		jsonLdBytes,
		blockCount: blocks.length,
		types,
		issues: [...new Set(issues)],
	}
}

async function main() {
	const sitemap = await fetchText("/sitemap.xml")
	if (sitemap.status !== 200) {
		console.error(`sitemap.xml -> HTTP ${sitemap.status} from ${origin}`)
		process.exitCode = 1
		return
	}

	const paths = [...new Set(sitemapPaths(sitemap.body).filter(Boolean))]
	const htmlPaths = paths.filter(
		(pathname) =>
			!pathname.endsWith(".xml") &&
			!pathname.endsWith(".txt") &&
			!pathname.endsWith(".md"),
	)

	const rows: PageAudit[] = []
	for (const pathname of htmlPaths) {
		const page = await fetchText(pathname)
		rows.push(auditHtml(pathname, page.body, page.status))
	}

	const issues = rows.flatMap((row) => row.issues)
	const sample = SAMPLE_PATHS.map((pathname) =>
		rows.find((row) => row.pathname === pathname),
	).filter((row): row is PageAudit => Boolean(row))

	console.log(
		`JSON-LD audit @ ${origin} (${htmlPaths.length} sitemap HTML URLs)`,
	)
	console.log(
		[
			"path".padEnd(52),
			"html".padStart(8),
			"jsonld".padStart(8),
			"blocks".padStart(6),
			"types",
		].join(" "),
	)
	for (const row of sample.length ? sample : rows.slice(0, 8)) {
		console.log(
			[
				row.pathname.padEnd(52),
				String(row.htmlBytes).padStart(8),
				String(row.jsonLdBytes).padStart(8),
				String(row.blockCount).padStart(6),
				row.types.slice(0, 8).join(","),
			].join(" "),
		)
		console.log(
			`${"".padEnd(52)} ${kb(row.htmlBytes)} html · ${kb(row.jsonLdBytes)} JSON-LD`,
		)
	}

	const heaviest = [...rows].sort((a, b) => b.jsonLdBytes - a.jsonLdBytes)
	console.log("Heaviest JSON-LD pages:")
	for (const row of heaviest.slice(0, 8)) {
		console.log(
			`  ${row.pathname} ${kb(row.jsonLdBytes)} (${row.types.join(", ")})`,
		)
	}

	if (issues.length) {
		console.error(`JSON-LD audit issues (${issues.length}):`)
		for (const issue of issues.slice(0, 40)) console.error(`  ${issue}`)
		if (issues.length > 40) console.error(`  … ${issues.length - 40} more`)
		process.exitCode = 1
		return
	}

	console.log(
		`JSON-LD audit passed. Canonical ${businessId} on every page. Homepage JSON-LD budget ${HOMEPAGE_JSON_LD_BUDGET_BYTES} bytes.`,
	)
}

main().catch((error) => {
	console.error(error)
	process.exitCode = 1
})
