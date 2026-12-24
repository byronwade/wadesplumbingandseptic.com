#!/usr/bin/env node
import { mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { ensureChromePath } from "./find-chrome.mjs"
import {
	killProcessTree,
	runNpmExec,
	startProductionServer,
} from "./local-production-server.mjs"

const outputDir = join(process.cwd(), "artifacts", "lighthouse")
const outputPath = join(outputDir, "desktop")
const reportPath = `${outputPath}.report.json`
const budgets = {
	performance: 90,
	accessibility: 95,
	"best-practices": 95,
	seo: 95,
}
const maxTtfbMs = 500

mkdirSync(outputDir, { recursive: true })
const chromePath = ensureChromePath()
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
	const result = runNpmExec(
		[
			"lighthouse@12",
			`${server.url}/`,
			"--only-categories=performance,accessibility,best-practices,seo",
			"--preset=desktop",
			"--chrome-flags=--headless --no-sandbox --disable-gpu --disable-dev-shm-usage",
			"--output=json",
			"--output=html",
			`--output-path=${outputPath}`,
			"--quiet",
		],
		{ env: { ...process.env, CHROME_PATH: chromePath } },
	)
	if ((result.status ?? 1) !== 0) {
		process.exitCode = result.status ?? 1
		throw new Error("lighthouse failed")
	}

	const report = JSON.parse(readFileSync(reportPath, "utf8"))
	const scores = Object.fromEntries(
		Object.entries(report.categories).map(([key, value]) => [
			key,
			Math.round((value.score || 0) * 100),
		]),
	)
	console.log(scores)
	const ttfb = report.audits["server-response-time"]?.numericValue ?? Infinity
	console.log("ttfbMs", ttfb)
	const failures = []
	for (const [key, min] of Object.entries(budgets)) {
		if ((scores[key] ?? 0) < min)
			failures.push(`${key}=${scores[key]} < ${min}`)
	}
	if (ttfb > maxTtfbMs) failures.push(`ttfb=${ttfb}ms > ${maxTtfbMs}ms`)
	if (failures.length) {
		console.error("Budget failures:", failures.join(", "))
		process.exitCode = 1
	}
} finally {
	await shutdown()
}
