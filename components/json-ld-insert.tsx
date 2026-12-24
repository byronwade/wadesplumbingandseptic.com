"use client"

import { usePathname, useServerInsertedHTML } from "next/navigation"

type FsLike = {
	readFileSync: (path: string, encoding: string) => string
}

type PathLike = {
	join: (...parts: string[]) => string
}

type OsLike = {
	tmpdir: () => string
}

type JsonLdMemory = typeof globalThis & {
	__wadesJsonLd?: Map<string, string>
}

/**
 * Next.js calls getServerInsertedHTML more than once per document, and a
 * second RSC pass of the same path can register the same graphs again.
 * Remember keys only for a short window so one HTML response stays at one
 * copy, while a later request or ISR rebuild can insert again.
 */
const flushedAt = new Map<string, number>()
const FLUSH_WINDOW_MS = 30_000

function alreadyFlushed(key: string) {
	const now = Date.now()
	const previous = flushedAt.get(key)
	if (previous !== undefined && now - previous < FLUSH_WINDOW_MS) return true
	flushedAt.set(key, now)
	if (flushedAt.size > 2_000) {
		for (const [entry, at] of flushedAt) {
			if (now - at >= FLUSH_WINDOW_MS) flushedAt.delete(entry)
		}
	}
	return false
}

function readStashedJsonLd(id: string): string {
	const fromMemory = (globalThis as JsonLdMemory).__wadesJsonLd?.get(id)
	if (fromMemory) return fromMemory
	if (
		typeof process === "undefined" ||
		typeof process.getBuiltinModule !== "function"
	) {
		return ""
	}
	try {
		const fs = process.getBuiltinModule("node:fs") as FsLike
		const path = process.getBuiltinModule("node:path") as PathLike
		const os = process.getBuiltinModule("node:os") as OsLike
		return fs.readFileSync(path.join(os.tmpdir(), "wades-jsonld", id), "utf8")
	} catch {
		return ""
	}
}

/**
 * Emits JSON-LD through useServerInsertedHTML so the graph is in the document
 * once and is not also serialized as a React child or client prop.
 */
export function JsonLdInsert({ id }: { id: string }) {
	const pathname = usePathname()
	const key = `${pathname}:${id}`

	useServerInsertedHTML(() => {
		const html = readStashedJsonLd(id)
		if (!html || alreadyFlushed(key)) return null
		return (
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: html }}
			/>
		)
	})
	return null
}
