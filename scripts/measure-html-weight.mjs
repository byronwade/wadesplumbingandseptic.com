#!/usr/bin/env node
/**
 * Measure raw HTML weight for the speed-pass templates.
 *
 *   node scripts/measure-html-weight.mjs https://www.wadesplumbingandseptic.com
 *   node scripts/measure-html-weight.mjs http://127.0.0.1:3000
 *
 * Bytes are uncompressed document size. Brotli is computed locally from the
 * same HTML (quality 5, close to CDN defaults) so identity-transfer curls
 * are comparable.
 */
import { brotliCompressSync, constants } from "node:zlib"

const DEFAULT_PAGES = [
	"/",
	"/expert-tips",
	"/service-offerings/septic-system-installation",
	"/contact",
]

const JSON_LD_RE =
	/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
const RSC_RE = /self\.__next_f\.push\(/g

function byteLength(value) {
	return Buffer.byteLength(value, "utf8")
}

function brotliBytes(html) {
	return brotliCompressSync(html, {
		params: {
			[constants.BROTLI_PARAM_QUALITY]: 5,
			[constants.BROTLI_PARAM_SIZE_HINT]: html.length,
		},
	}).length
}

function measureHtml(html) {
	const jsonLd = []
	for (const match of html.matchAll(JSON_LD_RE)) {
		jsonLd.push(byteLength(match[0]))
	}

	let jsBytes = 0
	let scriptTags = 0
	for (const match of html.matchAll(SCRIPT_RE)) {
		scriptTags += 1
		const attrs = match[1] ?? ""
		if (/type=["']application\/ld\+json["']/i.test(attrs)) continue
		jsBytes += byteLength(match[0])
	}

	const rscStart = html.indexOf("self.__next_f")
	const rscBytes =
		rscStart === -1
			? 0
			: byteLength(html.slice(rscStart, html.lastIndexOf("</script>") + 9))

	return {
		raw: byteLength(html),
		brotli: brotliBytes(html),
		jsonLdBytes: jsonLd.reduce((sum, n) => sum + n, 0),
		jsonLdBlocks: jsonLd,
		jsBytes,
		scriptTags,
		rscBytes,
		rscPushes: [...html.matchAll(RSC_RE)].length,
		svgUses: [...html.matchAll(/<use\b[^>]*href=["'][^"']*icons\.svg/gi)]
			.length,
		svgTags: [...html.matchAll(/<svg\b/gi)].length,
	}
}

function pad(value, width = 10) {
	return String(value).padStart(width)
}

function kb(bytes) {
	return `${(bytes / 1024).toFixed(1)} KB`
}

async function fetchHtml(base, path) {
	const url = new URL(path, base)
	const response = await fetch(url, {
		headers: {
			"accept-encoding": "identity",
			"user-agent": "WadeHtmlWeight/2",
		},
		redirect: "follow",
		signal: AbortSignal.timeout(30_000),
	})
	if (!response.ok) {
		throw new Error(`${url} -> HTTP ${response.status}`)
	}
	return response.text()
}

async function main() {
	const args = process.argv.slice(2).filter((arg) => arg !== "--json")
	const asJson = process.argv.includes("--json")
	const base = args[0] ?? "https://www.wadesplumbingandseptic.com"
	const pages = args.slice(1).length ? args.slice(1) : DEFAULT_PAGES

	const rows = []
	for (const path of pages) {
		const html = await fetchHtml(base, path)
		const stats = measureHtml(html)
		rows.push({ path, ...stats })
	}

	if (asJson) {
		console.log(JSON.stringify({ base, rows }, null, 2))
		return
	}

	console.log(`HTML weight @ ${base}`)
	console.log(
		[
			pad("path", 48),
			pad("raw"),
			pad("brotli"),
			pad("JSON-LD"),
			pad("JS"),
			pad("RSC"),
			pad("scripts", 8),
		].join(" "),
	)
	for (const row of rows) {
		console.log(
			[
				pad(row.path, 48),
				pad(row.raw),
				pad(row.brotli),
				pad(row.jsonLdBytes),
				pad(row.jsBytes),
				pad(row.rscBytes),
				pad(row.scriptTags, 8),
			].join(" "),
		)
		console.log(
			`${"".padStart(48)}  ${kb(row.raw)} raw · ${kb(row.brotli)} br · JSON-LD [${row.jsonLdBlocks.map(kb).join(" + ") || "none"}] · ${row.svgTags} svg / ${row.svgUses} sprite uses`,
		)
	}
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
