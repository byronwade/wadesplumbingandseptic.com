import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

import type { Collection, ContentDocument } from "@/lib/content"
import { extractContentConversion } from "@/lib/content-conversion"
import { sanitizeArticleContent } from "@/lib/sanitize-content"
import {
	replaceUnverifiedPhotoUrls,
	resolveVerifiedPhoto,
} from "@/lib/verified-photos"
import { parsePostVideo } from "@/lib/video"

const CONTENT_ROOT = path.join(process.cwd(), "content")

function collectionPath(collection: Collection) {
	return path.join(CONTENT_ROOT, collection)
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

function normalizeDate(value: unknown) {
	if (!value) return undefined
	const raw = value instanceof Date ? value.toISOString() : String(value)
	const day = raw.slice(0, 10)
	return DATE_ONLY.test(day) ? day : undefined
}

let gitContentDates: Map<string, string> | undefined

/** Newest commit day per path under `content/` and `lib/glossary/`. */
function loadGitContentDates() {
	if (gitContentDates) return gitContentDates
	gitContentDates = new Map()
	try {
		const output = execFileSync(
			"git",
			["log", "--format=%cs", "--name-only", "--", "content", "lib/glossary"],
			{ encoding: "utf8", maxBuffer: 20_000_000 },
		)
		let current: string | undefined
		for (const line of output.split("\n")) {
			if (DATE_ONLY.test(line)) {
				current = line
				continue
			}
			if (!line || !current || gitContentDates.has(line)) continue
			gitContentDates.set(line, current)
		}
	} catch {
		// Shallow clones and git-less test stubs still have frontmatter dates.
	}
	return gitContentDates
}

function gitDayForFile(absolutePath: string) {
	const relative = path
		.relative(process.cwd(), absolutePath)
		.split(path.sep)
		.join("/")
	return loadGitContentDates().get(relative)
}

function parseDocument(absolutePath: string, slug: string): ContentDocument {
	const source = fs.readFileSync(absolutePath, "utf8")
	const { data, content } = matter(source)
	const title = String(data.title ?? slug)
	const description = String(data.description ?? "")
	const eyebrow = data.eyebrow ? String(data.eyebrow) : undefined
	const { content: articleContent, conversion } = extractContentConversion(
		sanitizeArticleContent(content),
		{ title, description, slug, eyebrow },
	)
	const sourceModified = gitDayForFile(absolutePath)
	const category = data.category ? String(data.category) : undefined
	const photoContext = { category, slug, title }

	return {
		slug,
		title,
		heroTitle: data.heroTitle
			? String(data.heroTitle).trim() || undefined
			: undefined,
		description,
		content: replaceUnverifiedPhotoUrls(articleContent, {
			...photoContext,
			role: "detail",
		}),
		conversion,
		category,
		date: normalizeDate(data.date),
		updated: normalizeDate(data.updated),
		sourceModified,
		image: data.image
			? resolveVerifiedPhoto(String(data.image), {
					...photoContext,
					role: "hero",
				})
			: undefined,
		imageAlt: data.imageAlt ? String(data.imageAlt) : undefined,
		eyebrow,
		order: data.order === undefined ? undefined : Number(data.order),
		featured: Boolean(data.featured),
		gallery: Array.isArray(data.gallery)
			? data.gallery.map((image) => ({
					src: resolveVerifiedPhoto(String(image.src), {
						...photoContext,
						role: "detail",
					}),
					alt: String(image.alt),
					width: Number(image.width),
					height: Number(image.height),
					caption: image.caption ? String(image.caption) : undefined,
				}))
			: undefined,
		tags: Array.isArray(data.tags)
			? data.tags.map((tag) => String(tag))
			: undefined,
		noindex: Boolean(data.noindex),
		video: parsePostVideo(data.video),
	}
}

function readCollection(collection: Collection): ContentDocument[] {
	const directory = collectionPath(collection)

	if (!fs.existsSync(directory)) return []

	const files = fs.readdirSync(directory, {
		recursive: true,
		withFileTypes: true,
	})

	return files
		.filter((file) => file.isFile() && file.name.endsWith(".md"))
		.map((file) => {
			const absolutePath = path.join(file.parentPath, file.name)
			const slug = path
				.relative(directory, absolutePath)
				.replace(/\.md$/, "")
				.split(path.sep)
				.join("/")
			return parseDocument(absolutePath, slug)
		})
		.sort((a, b) => {
			if (a.order !== undefined || b.order !== undefined) {
				return (a.order ?? 999) - (b.order ?? 999)
			}

			if (a.date || b.date) {
				return String(b.date ?? "").localeCompare(String(a.date ?? ""))
			}

			return a.title.localeCompare(b.title)
		})
}

export function loadCollectionFromDisk(collection: Collection) {
	return readCollection(collection)
}
