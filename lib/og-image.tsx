import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { initWasm, Resvg } from "@resvg/resvg-wasm"
import satori from "satori"

import { OG_HEIGHT, OG_WIDTH, sanitizeOgImagePath } from "@/lib/og"
import { siteConfig } from "@/lib/site"

export type OgRenderOptions = {
	title: string
	eyebrow?: string
	/** Site-relative /images/… path for the full-bleed photo. */
	image?: string | null
	/** Request origin so the Worker can fetch public PNG/JPEG without Node fs. */
	origin?: string
}

const INK = "#0E0C0A"
const ESPRESSO = "#23140b"
const COPPER_BRIGHT = "#e18e4c"
const PAPER = "#fcfaf6"
const MUTED = "#d6cfc4"

type OgAssetPack = {
	archivo: string
	manropeBold: string
	manropeMedium: string
	mark: string
}

async function loadOgAssetPack(): Promise<OgAssetPack | null> {
	try {
		const generated = await import("@/lib/generated/og-assets.json")
		return generated.default as OgAssetPack
	} catch {
		return null
	}
}

async function loadOgAsset(filename: string) {
	return readFile(join(process.cwd(), "assets/og", filename))
}

function bufferFromBase64(value: string) {
	return Buffer.from(value, "base64")
}

export async function loadOgFonts() {
	const pack = await loadOgAssetPack()
	const [archivo, manropeBold, manropeMedium] = pack
		? [
				bufferFromBase64(pack.archivo),
				bufferFromBase64(pack.manropeBold),
				bufferFromBase64(pack.manropeMedium),
			]
		: await Promise.all([
				loadOgAsset("Archivo-ExtraBold.woff"),
				loadOgAsset("Manrope-Bold.woff"),
				loadOgAsset("Manrope-Medium.woff"),
			])

	return [
		{
			name: "Archivo",
			data: archivo,
			weight: 800 as const,
			style: "normal" as const,
		},
		{
			name: "Manrope",
			data: manropeBold,
			weight: 700 as const,
			style: "normal" as const,
		},
		{
			name: "Manrope",
			data: manropeMedium,
			weight: 500 as const,
			style: "normal" as const,
		},
	]
}

export async function loadOgMarkDataUrl() {
	const pack = await loadOgAssetPack()
	if (pack) return `data:image/png;base64,${pack.mark}`
	const mark = await loadOgAsset("wades-mark.png")
	return `data:image/png;base64,${mark.toString("base64")}`
}

function isPngOrJpeg(path: string) {
	return /\.(png|jpe?g)$/i.test(path)
}

/** Load a public PNG/JPEG for Satori. WebP needs a decoder Workers do not ship. */
export async function loadPublicPhotoBuffer(
	image: string | null | undefined,
	origin?: string,
): Promise<ArrayBuffer | null> {
	const path = sanitizeOgImagePath(image ?? undefined)
	if (!path || !isPngOrJpeg(path)) return null

	if (origin) {
		try {
			const response = await fetch(new URL(path, origin))
			if (!response.ok) return null
			return response.arrayBuffer()
		} catch {
			return null
		}
	}

	try {
		const file = await readFile(join(process.cwd(), "public", path))
		return file.buffer.slice(
			file.byteOffset,
			file.byteOffset + file.byteLength,
		) as ArrayBuffer
	} catch {
		return null
	}
}

let resvgReady: Promise<void> | null = null

async function ensureResvg() {
	if (!resvgReady) {
		resvgReady = (async () => {
			const wasmUrl = new URL(
				"@resvg/resvg-wasm/index_bg.wasm",
				import.meta.url,
			)
			const wasm = await fetch(wasmUrl).then((response) =>
				response.arrayBuffer(),
			)
			await initWasm(wasm)
		})()
	}
	await resvgReady
}

function titleFontSize(title: string) {
	if (title.length > 90) return 46
	if (title.length > 60) return 54
	if (title.length > 36) return 62
	return 72
}

export async function renderOgImage({
	title,
	eyebrow,
	image,
	origin,
}: OgRenderOptions) {
	const [fonts, markSrc, photoBuffer] = await Promise.all([
		loadOgFonts(),
		loadOgMarkDataUrl(),
		loadPublicPhotoBuffer(image, origin),
	])

	const displayTitle = title.trim() || siteConfig.name
	const displayEyebrow = (eyebrow?.trim() || "Santa Cruz County").toUpperCase()
	const size = titleFontSize(displayTitle)
	const hasPhoto = Boolean(photoBuffer)

	const svg = await satori(
		<div
			style={{
				width: OG_WIDTH,
				height: OG_HEIGHT,
				display: "flex",
				position: "relative",
				backgroundColor: INK,
				color: PAPER,
				fontFamily: "Manrope",
			}}
		>
			{hasPhoto ? (
				<div
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: OG_WIDTH,
						height: OG_HEIGHT,
						display: "flex",
					}}
				>
					<img
						alt=""
						height={OG_HEIGHT}
						src={photoBuffer as unknown as string}
						width={OG_WIDTH}
					/>
				</div>
			) : null}

			{/* Full-bleed scrim: photo reads edge-to-edge; type stays legible. */}
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					width: OG_WIDTH,
					height: OG_HEIGHT,
					display: "flex",
					backgroundImage: hasPhoto
						? `linear-gradient(105deg, rgba(14,12,10,0.96) 0%, rgba(14,12,10,0.88) 38%, rgba(35,20,11,0.45) 62%, rgba(14,12,10,0.2) 100%)`
						: `linear-gradient(145deg, ${ESPRESSO} 0%, ${INK} 48%, #141414 100%)`,
				}}
			/>

			{!hasPhoto ? (
				<div
					style={{
						position: "absolute",
						top: 80,
						right: 40,
						width: 360,
						height: 360,
						display: "flex",
						opacity: 0.1,
					}}
				>
					<img alt="" height={360} src={markSrc} width={360} />
				</div>
			) : null}

			{/* Content column */}
			<div
				style={{
					position: "relative",
					display: "flex",
					flexDirection: "column",
					width: OG_WIDTH,
					height: OG_HEIGHT,
					paddingTop: 44,
					paddingBottom: 36,
					paddingLeft: 56,
					paddingRight: 56,
				}}
			>
				{/* Wordmark: mark sits plain, no circular badge frame */}
				<div
					style={{
						display: "flex",
						flexDirection: "row",
						alignItems: "center",
					}}
				>
					<img
						alt=""
						height={64}
						src={markSrc}
						style={{ width: 64, height: 64 }}
						width={64}
					/>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							marginLeft: 16,
						}}
					>
						<div
							style={{
								display: "flex",
								fontFamily: "Archivo",
								fontSize: 34,
								fontWeight: 800,
								letterSpacing: "-0.03em",
								lineHeight: 1,
								color: PAPER,
							}}
						>
							{"Wade's"}
						</div>
						<div
							style={{
								display: "flex",
								marginTop: 6,
								fontFamily: "Manrope",
								fontSize: 13,
								fontWeight: 700,
								letterSpacing: "0.2em",
								textTransform: "uppercase",
								color: COPPER_BRIGHT,
							}}
						>
							Plumbing & Septic
						</div>
					</div>
				</div>

				<div
					style={{
						display: "flex",
						marginTop: 48,
						fontFamily: "Manrope",
						fontSize: 14,
						fontWeight: 700,
						letterSpacing: "0.2em",
						color: COPPER_BRIGHT,
					}}
				>
					{displayEyebrow}
				</div>

				<div
					style={{
						display: "flex",
						marginTop: 12,
						fontFamily: "Archivo",
						fontSize: size,
						fontWeight: 800,
						letterSpacing: "-0.04em",
						lineHeight: 0.98,
						color: PAPER,
						width: 700,
					}}
				>
					{displayTitle}
				</div>

				<div
					style={{
						display: "flex",
						marginTop: 32,
						flexDirection: "column",
						alignItems: "flex-start",
					}}
				>
					<div
						style={{
							display: "flex",
							width: 48,
							height: 2,
							backgroundColor: COPPER_BRIGHT,
						}}
					/>
					<div
						style={{
							display: "flex",
							marginTop: 14,
							fontFamily: "Manrope",
							fontSize: 12,
							fontWeight: 700,
							letterSpacing: "0.2em",
							textTransform: "uppercase",
							color: COPPER_BRIGHT,
						}}
					>
						Call now
					</div>
					<div
						style={{
							display: "flex",
							marginTop: 6,
							fontFamily: "Archivo",
							fontSize: 28,
							fontWeight: 800,
							letterSpacing: "-0.03em",
							lineHeight: 1,
							color: PAPER,
						}}
					>
						{siteConfig.phone}
					</div>
				</div>

				<div style={{ display: "flex", flexGrow: 1 }} />

				<div
					style={{
						display: "flex",
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "space-between",
						borderTop: "2px solid rgba(225,142,76,0.45)",
						paddingTop: 18,
						width: 700,
					}}
				>
					<div
						style={{
							display: "flex",
							fontFamily: "Manrope",
							fontSize: 16,
							fontWeight: 500,
							color: PAPER,
						}}
					>
						{siteConfig.brandPromise}
					</div>
					<div
						style={{
							display: "flex",
							fontFamily: "Manrope",
							fontSize: 14,
							fontWeight: 700,
							letterSpacing: "0.14em",
							textTransform: "uppercase",
							color: MUTED,
						}}
					>
						CSLB #{siteConfig.licenseNumber}
					</div>
				</div>
			</div>
		</div>,
		{
			width: OG_WIDTH,
			height: OG_HEIGHT,
			fonts,
		},
	)

	await ensureResvg()
	const png = new Resvg(svg, {
		fitTo: { mode: "width", value: OG_WIDTH },
	})
		.render()
		.asPng()

	return new Response(Uint8Array.from(png), {
		headers: { "Content-Type": "image/png" },
	})
}
