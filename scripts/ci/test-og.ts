import assert from "node:assert/strict"
import fs from "node:fs"

import sharp from "sharp"

import {
	buildOgImagePath,
	defaultOgEyebrow,
	OG_HEIGHT,
	OG_WIDTH,
	sanitizeOgImagePath,
} from "../../lib/og"

assert.equal(
	sanitizeOgImagePath("/images/work/foo.webp"),
	"/images/work/foo.webp",
)
assert.equal(sanitizeOgImagePath("/api/secret"), null)
assert.equal(sanitizeOgImagePath("../etc/passwd"), null)
assert.equal(
	sanitizeOgImagePath(
		"https://www.wadesplumbingandseptic.com/images/team/byron-working.webp",
	),
	"/images/team/byron-working.webp",
)
assert.equal(
	sanitizeOgImagePath("https://evil.example/images/team/byron-working.webp"),
	null,
)

const path = buildOgImagePath({
	title: "Drain Cleaning",
	eyebrow: "Plumbing",
	image: "/images/work/precision-valve-installation.webp",
})
assert.ok(path.startsWith("/api/og?"))
assert.ok(path.includes("title=Drain"))
assert.ok(path.includes("eyebrow=Plumbing"))
assert.ok(
	path.includes("image=%2Fimages%2Fwork%2Fprecision-valve-installation.webp"),
)

assert.equal(defaultOgEyebrow("article"), "Expert Tip")
assert.equal(defaultOgEyebrow("website"), "Wade's Plumbing & Septic")

const ogSource = fs.readFileSync("lib/og-image.tsx", "utf8")
assert.match(
	ogSource,
	/from "@resvg\/resvg-wasm\/index_bg\.wasm"/,
	"Resvg wasm must load as a Vite/Worker module, not new URL(import.meta.url)",
)
assert.doesNotMatch(ogSource, /new URL\(\s*"@resvg\/resvg-wasm/)
assert.match(ogSource, /Call now/)
assert.match(ogSource, /siteConfig\.phone/)
assert.match(ogSource, /siteConfig\.brandPromise/)
assert.match(ogSource, /CSLB #\{siteConfig\.licenseNumber\}/)
assert.doesNotMatch(
	ogSource,
	/backgroundColor:\s*COPPER[^_]/,
	"OG cards must not paint a fake clickable copper button",
)
assert.doesNotMatch(
	ogSource,
	/borderRadius:\s*4/,
	"OG cards must not use a button-shaped rectangle around the phone number",
)

async function main() {
	const { loadPublicPhotoBuffer } = await import("../../lib/og-photo")

	const webp = fs.readFileSync(
		"public/images/work/precision-valve-installation.webp",
	)
	const converted = await sharp(webp)
		.rotate()
		.resize(OG_WIDTH, OG_HEIGHT, { fit: "cover", position: "center" })
		.png({ compressionLevel: 8 })
		.toBuffer()
	const meta = await sharp(converted).metadata()
	assert.equal(meta.format, "png")
	assert.equal(meta.width, OG_WIDTH)
	assert.equal(meta.height, OG_HEIGHT)

	assert.equal(await loadPublicPhotoBuffer("/api/secret"), null)
	assert.equal(
		await loadPublicPhotoBuffer(
			"/images/work/precision-valve-installation.webp",
		),
		null,
		"WebP photos are skipped on the Worker OG path",
	)

	console.log("og helpers ok")
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
