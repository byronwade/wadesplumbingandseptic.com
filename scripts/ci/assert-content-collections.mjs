#!/usr/bin/env node
import { existsSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

const root = join(process.cwd(), "content")
const required = ["pages", "posts", "services"]

for (const name of required) {
	const dir = join(root, name)
	if (!existsSync(dir) || !statSync(dir).isDirectory()) {
		console.error(`missing content collection directory: content/${name}`)
		process.exit(1)
	}
}

function countMarkdown(dir) {
	let count = 0
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name)
		if (entry.isDirectory()) count += countMarkdown(full)
		else if (entry.isFile() && entry.name.endsWith(".md")) count += 1
	}
	return count
}

const markdownCount = countMarkdown(root)
if (markdownCount <= 50) {
	console.error(
		`expected more than 50 markdown files under content/, found ${markdownCount}`,
	)
	process.exit(1)
}

console.log(`content collections ok (${markdownCount} markdown files)`)
