#!/usr/bin/env node
import { join } from "node:path"

import {
	installServerShutdown,
	runTsxScript,
	startProductionServer,
} from "./local-production-server.mjs"

const server = await startProductionServer()
const shutdown = installServerShutdown(() => server.pid)

try {
	console.log(`production server ready on ${server.url}`)
	const result = runTsxScript(join("scripts", "ci", "crawl-built-seo.ts"), {
		env: { ...process.env, BASE_URL: server.url },
	})
	const code = result.status ?? 1
	if (code !== 0) process.exitCode = code
} finally {
	shutdown()
}
