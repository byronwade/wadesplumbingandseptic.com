/**
 * Full-bleed homepage hero derivatives from the twilight redwood photograph.
 *
 * `public/images/team/byron-working.webp` is the native 1200×900 source (kept
 * as-is for OG, about, and archive cards). This writes cinematic-graded
 * 640 / 828 / 1200 / 1600 WebP+AVIF siblings for the homepage <picture>.
 *
 * 1600w is a Lanczos3 upscale of the 1200px original so a 1440px full-bleed
 * stage is not stretching a 74 KB file. Gentle unsharp + a slight contrast
 * and saturation lift keep twilight blue and warm string lights crisp
 * without inventing detail.
 *
 * next/image is unoptimized on this host, so these files are what the browser
 * actually downloads.
 */
import { renameSync, unlinkSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import sharp from "sharp"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const source = join(root, "public/images/team/byron-working.webp")
const destDir = join(root, "public/images/team")

const WIDTHS = [640, 828, 1200, 1600]

function gradeAndResize(width) {
	return sharp(source)
		.rotate()
		.modulate({
			brightness: 1.03,
			saturation: 1.12,
		})
		.linear(1.07, -8)
		.resize({
			width,
			kernel: sharp.kernel.lanczos3,
			withoutEnlargement: false,
		})
		.sharpen({
			sigma: 0.85,
			m1: 0.55,
			m2: 1.05,
			x1: 2,
			y2: 10,
			y3: 20,
		})
}

async function writeAtomic(pipeline, destAbs) {
	const tmp = `${destAbs}.tmp`
	await pipeline.toFile(tmp)
	try {
		renameSync(tmp, destAbs)
	} catch (error) {
		try {
			unlinkSync(tmp)
		} catch {
			/* ignore */
		}
		throw error
	}
}

const meta = await sharp(source).metadata()
console.log(
	`source ${meta.width}×${meta.height} ${meta.format} ${(meta.size / 1024).toFixed(1)} KB`,
)

for (const width of WIDTHS) {
	const webpPath = join(destDir, `byron-working-${width}.webp`)
	const avifPath = join(destDir, `byron-working-${width}.avif`)

	await writeAtomic(
		gradeAndResize(width).webp({
			quality: 78,
			effort: 6,
			smartSubsample: true,
		}),
		webpPath,
	)
	await writeAtomic(
		gradeAndResize(width).avif({
			quality: 56,
			effort: 6,
			chromaSubsampling: "4:2:0",
		}),
		avifPath,
	)

	const webpMeta = await sharp(webpPath).metadata()
	const avifMeta = await sharp(avifPath).metadata()
	console.log(
		`${width}w  webp ${(webpMeta.size / 1024).toFixed(1)} KB  avif ${(avifMeta.size / 1024).toFixed(1)} KB  ${webpMeta.width}×${webpMeta.height}`,
	)
}
