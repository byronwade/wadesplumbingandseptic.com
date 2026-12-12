import { createHash } from "node:crypto"
import { mkdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import "server-only"

const STASH_DIR = join(tmpdir(), "wades-jsonld")

type JsonLdMemory = typeof globalThis & {
	__wadesJsonLd?: Map<string, string>
}

function memoryStore() {
	const global = globalThis as JsonLdMemory
	if (!global.__wadesJsonLd) global.__wadesJsonLd = new Map()
	return global.__wadesJsonLd
}

export function serializeJsonLd(data: unknown) {
	// Escape characters that can break out of a <script> context.
	return JSON.stringify(data)
		.replace(/</g, "\\u003c")
		.replace(/>/g, "\\u003e")
		.replace(/&/g, "\\u0026")
		.replace(/\u2028/g, "\\u2028")
		.replace(/\u2029/g, "\\u2029")
}

/** Persist a graph so the client insert hook can emit it without RSC props. */
export function stashJsonLd(html: string): string {
	const id = createHash("sha256").update(html).digest("hex").slice(0, 24)
	memoryStore().set(id, html)
	try {
		mkdirSync(STASH_DIR, { recursive: true })
		writeFileSync(join(STASH_DIR, id), html)
	} catch {
		// Same-isolate SSR can still read the in-memory copy.
	}
	return id
}
