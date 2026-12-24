#!/usr/bin/env node
import { writeFileSync } from "node:fs"

import { runNpmExec } from "./local-production-server.mjs"

const result = runNpmExec(["@shadscan/cli@0.7.0", "--json"], {
	encoding: "utf8",
})

if (result.stderr) process.stderr.write(result.stderr)
if ((result.status ?? 1) !== 0) {
	if (result.stdout) process.stdout.write(result.stdout)
	process.exit(result.status ?? 1)
}

writeFileSync("shadscan-report.json", result.stdout, "utf8")
console.log("wrote shadscan-report.json")
