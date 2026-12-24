#!/usr/bin/env node
import { spawnSync } from "node:child_process"
import { statfsSync } from "node:fs"
import os from "node:os"

import { findChromePath } from "./find-chrome.mjs"

function npmVersion() {
	const result = spawnSync("npm", ["-v"], {
		encoding: "utf8",
		shell: true,
		windowsHide: true,
	})
	const version = (result.stdout || "").trim()
	return version || "unavailable"
}

function diskSummary() {
	try {
		const stats = statfsSync(process.cwd())
		const toGb = (blocks) =>
			((Number(stats.bsize) * Number(blocks)) / 1024 / 1024 / 1024).toFixed(1)
		return {
			free_gb: toGb(stats.bavail),
			total_gb: toGb(stats.blocks),
		}
	} catch {
		return { free_gb: "unavailable", total_gb: "unavailable" }
	}
}

const disk = diskSummary()
console.log(`runner=${process.env.RUNNER_NAME || "unknown"}`)
console.log(
	`os=${os.type()} ${os.release()} ${os.arch()} platform=${os.platform()}`,
)
console.log(`node=${process.version}`)
console.log(`npm=${npmVersion()}`)
console.log(`cwd=${process.cwd()}`)
console.log(`cpus=${os.cpus().length}`)
console.log(`freemem_mb=${Math.round(os.freemem() / 1024 / 1024)}`)
console.log(`totalmem_mb=${Math.round(os.totalmem() / 1024 / 1024)}`)
console.log(`disk_free_gb=${disk.free_gb}`)
console.log(`disk_total_gb=${disk.total_gb}`)

if (process.argv.includes("--chrome")) {
	console.log(`chrome=${findChromePath() || "no chrome binary listed"}`)
}
