import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { sanitizeOgImagePath } from "@/lib/og"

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
