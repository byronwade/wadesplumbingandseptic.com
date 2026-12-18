import fs from "node:fs"
import path from "node:path"

import matter from "gray-matter"

const STOP = new Set(
	`a an the and or of to in for on at by with from as is are was were be been being this that these those it its their our we you your they them he she his her not no nor but if then than so too also can may must do does did doing have has had having will would should could about into over after before under out up down just only more most other some any each both few such same own`.split(
		" ",
	),
)

export function visibleWords(markdown: string, dropStopwords = true) {
	let text = markdown
	if (text.startsWith("---")) {
		text = text.replace(/^---\n[\s\S]*?\n---\n/, "")
	}
	text = text.replace(/```[\s\S]*?```/g, " ")
	text = text.replace(/!\[[^\]]*]\([^)]*\)/g, " ")
	text = text.replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
	text = text.replace(/[#>*_`]+/g, " ")
	text = text.replace(/https?:\/\/\S+/g, " ")
	const words = text.toLowerCase().match(/[a-z0-9']+/g) ?? []
	if (!dropStopwords) return words
	return words.filter((word) => !STOP.has(word) && word.length > 2)
}

export function jaccard(a: string[], b: string[]) {
	const left = new Set(a)
	const right = new Set(b)
	let intersection = 0
	for (const word of left) {
		if (right.has(word)) intersection += 1
	}
	const union = left.size + right.size - intersection
	return union === 0 ? 0 : intersection / union
}

export function townMarkdownPath(slug: string) {
	return path.join(
		"content",
		"pages",
		"service-area",
		`${slug}-ca-plumbing-septic-services.md`,
	)
}

export function loadTownMarkdown(slug: string) {
	return fs.readFileSync(townMarkdownPath(slug), "utf8")
}

export function townOverlap(a: string, b: string, dropStopwords = true) {
	const sourceA = matter(loadTownMarkdown(a))
	const sourceB = matter(loadTownMarkdown(b))
	return jaccard(
		visibleWords(sourceA.content, dropStopwords),
		visibleWords(sourceB.content, dropStopwords),
	)
}

export function allTownPairOverlaps(slugs: string[], dropStopwords = true) {
	const rows: Array<{ a: string; b: string; jaccard: number }> = []
	for (let i = 0; i < slugs.length; i += 1) {
		for (let j = i + 1; j < slugs.length; j += 1) {
			const a = slugs[i]!
			const b = slugs[j]!
			rows.push({ a, b, jaccard: townOverlap(a, b, dropStopwords) })
		}
	}
	return rows.sort((left, right) => right.jaccard - left.jaccard)
}
