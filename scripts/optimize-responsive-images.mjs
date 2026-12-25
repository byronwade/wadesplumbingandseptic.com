/**
 * Build phone-width WebP/AVIF siblings for large local photos.
 *
 * next/image is unoptimized on this host, so `sizes` and `quality` do not
 * resize files. Phones were downloading 1200px+ heroes for ~370px boxes.
 * This writes `-640.webp` / `-640.avif` when the source is wider than 640px,
 * `-828` when it is wider than 828px, a matching full-size `.avif` when one
 * is missing, and a mapping module the UI imports.
 */
import {
	existsSync,
	mkdirSync,
	readFileSync,
	renameSync,
	statSync,
	unlinkSync,
	writeFileSync,
} from "node:fs"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

import sharp from "sharp"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const publicRoot = join(root, "public")

const dirs = [
	"images/work",
	"images/locations",
	"images/team",
	"images/services",
]

const PHONE_WIDTH = 640
const TABLET_WIDTH = 828
const SKIP_NAME =
	/(?:-640|-828|-1200|-1600|hero-mobile|hero-desktop|hero-portrait|mark-sm)$/

const avif = {}
const narrow = {}

async function writeVariant(absPath, destAbs, { width, format, quality }) {
	const resized = sharp(absPath).resize({
		width,
		withoutEnlargement: true,
	})
	const tmp = `${destAbs}.tmp`
	if (format === "webp") {
		await resized.webp({ quality, effort: 6 }).toFile(tmp)
	} else {
		await resized.avif({ quality, effort: 6 }).toFile(tmp)
	}
	if (!existsSync(destAbs) || statSync(tmp).size < statSync(destAbs).size) {
		renameSync(tmp, destAbs)
	} else {
		unlinkSync(tmp)
	}
}

async function processFile(absPath) {
	const rel = relative(publicRoot, absPath).replaceAll("\\", "/")
	const publicPath = `/${rel}`
	const parsed = rel.match(/^(.*)\.webp$/)
	if (!parsed) return
	const stem = parsed[1]
	const baseName = stem.split("/").at(-1)
	if (SKIP_NAME.test(baseName)) {
		const skippedAvif = join(publicRoot, `${stem}.avif`)
		if (existsSync(skippedAvif)) {
			avif[publicPath] = `/${stem}.avif`
		}
		return
	}

	const image = sharp(absPath)
	const meta = await image.metadata()
	const width = meta.width ?? 0
	const height = meta.height ?? 0
	if (width < 2 || height < 2) return

	const avifPath = join(publicRoot, `${stem}.avif`)
	const avifPublic = `/${stem}.avif`
	if (existsSync(avifPath)) {
		avif[publicPath] = avifPublic
	} else {
		try {
			const tmp = `${avifPath}.tmp`
			await sharp(absPath).avif({ quality: 48, effort: 6 }).toFile(tmp)
			renameSync(tmp, avifPath)
			avif[publicPath] = avifPublic
		} catch (error) {
			console.warn(`avif failed for ${publicPath}:`, error.message)
		}
	}

	if (width > PHONE_WIDTH) {
		const phoneStem = `${stem}-640`
		const phoneWebpPath = join(publicRoot, `${phoneStem}.webp`)
		const phoneAvifPath = join(publicRoot, `${phoneStem}.avif`)
		if (!existsSync(phoneWebpPath)) {
			await writeVariant(absPath, phoneWebpPath, {
				width: PHONE_WIDTH,
				format: "webp",
				quality: 60,
			})
		}
		if (!existsSync(phoneAvifPath)) {
			await writeVariant(absPath, phoneAvifPath, {
				width: PHONE_WIDTH,
				format: "avif",
				quality: 45,
			})
		}
		if (existsSync(phoneWebpPath)) {
			narrow[publicPath] = `/${phoneStem}.webp`
			if (existsSync(phoneAvifPath)) {
				avif[`/${phoneStem}.webp`] = `/${phoneStem}.avif`
			}
		}
	}

	if (width > TABLET_WIDTH) {
		const tabletStem = `${stem}-828`
		const tabletWebpPath = join(publicRoot, `${tabletStem}.webp`)
		const tabletAvifPath = join(publicRoot, `${tabletStem}.avif`)
		if (!existsSync(tabletWebpPath)) {
			await writeVariant(absPath, tabletWebpPath, {
				width: TABLET_WIDTH,
				format: "webp",
				quality: 60,
			})
		}
		if (!existsSync(tabletAvifPath)) {
			await writeVariant(absPath, tabletAvifPath, {
				width: TABLET_WIDTH,
				format: "avif",
				quality: 45,
			})
		}
		if (existsSync(tabletAvifPath)) {
			avif[`/${tabletStem}.webp`] = `/${tabletStem}.avif`
		}
		if (!narrow[publicPath] && existsSync(tabletWebpPath)) {
			narrow[publicPath] = `/${tabletStem}.webp`
		}
	}
}

const { glob } = await import("node:fs/promises")

const referenced = new Set()
const imgRe = /\/images\/wordpress\/[A-Za-z0-9_./-]+\.webp/g
for await (const entry of glob(
	"{content,lib,components,app}/**/*.{md,ts,tsx}",
	{
		cwd: root,
	},
)) {
	const text = readFileSync(join(root, entry), "utf8")
	for (const match of text.matchAll(imgRe)) {
		referenced.add(match[0].slice(1))
	}
}

const files = []
for (const dir of dirs) {
	for await (const entry of glob("**/*.webp", {
		cwd: join(publicRoot, dir),
	})) {
		files.push(join(publicRoot, dir, entry))
	}
}
for (const rel of referenced) {
	const abs = join(publicRoot, rel)
	if (existsSync(abs)) files.push(abs)
}

const seen = new Set()
for (const abs of files) {
	if (seen.has(abs)) continue
	seen.add(abs)
	await processFile(abs)
}

const out = join(root, "lib/image-variants.generated.ts")
mkdirSync(dirname(out), { recursive: true })
const serialize = (obj) =>
	Object.entries(obj)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([from, to]) => `\t${JSON.stringify(from)}: ${JSON.stringify(to)},`)
		.join("\n")

writeFileSync(
	out,
	`/* Generated by scripts/optimize-responsive-images.mjs. Do not edit. */\n` +
		`export const imageAvif = {\n${serialize(avif)}\n} as const\n\n` +
		`export const imageNarrow = {\n${serialize(narrow)}\n} as const\n`,
)

console.log(
	`wrote ${Object.keys(avif).length} avif maps and ${Object.keys(narrow).length} narrow maps to ${relative(root, out)} (${referenced.size} referenced wordpress files)`,
)
