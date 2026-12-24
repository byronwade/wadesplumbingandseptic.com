#!/usr/bin/env node
import { readFileSync } from "node:fs"

const report = JSON.parse(readFileSync("shadscan-report.json", "utf8"))
console.log("score", report.score, "grade", report.grade)
console.log("workItems", (report.workItems || []).length)
