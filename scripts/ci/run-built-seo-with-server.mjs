#!/usr/bin/env node
import { join } from "node:path"

import {
	killProcessTree,
	runTsxScript,
	startProductionServer,
} from "./local-production-server.mjs"

const server = await startProductionServer()
let shuttingDown = false

async function shutdown() {
	if (shuttingDown) return
	shuttingDown = true
	await killProcessTree(server.pid)
}

process.once("SIGINT", () => {
	shutdown().then(
		() => process.exit(130),
		() => process.exit(130),
	)
})
process.once("SIGTERM", () => {
	shutdown().then(
		() => process.exit(143),
		() => process.exit(143),
	)
})

try {
	console.log(`production server ready on ${server.url}`)
	const result = runTsxScript(join("scripts", "ci", "crawl-built-seo.ts"), {
		env: { ...process.env, BASE_URL: server.url },
	})
	const code = result.status ?? 1
	if (code !== 0) process.exitCode = code
} finally {
	await shutdown()
}
