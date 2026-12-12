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

const flushed = new Set<string>()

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
	const html = readStashedJsonLd(id)
	const key = `${pathname}:${id}`

	useServerInsertedHTML(() => {
		if (!html || flushed.has(key)) return null
		flushed.add(key)
		return (
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: html }}
			/>
		)
	})
	return null
}
