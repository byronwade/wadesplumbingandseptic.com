import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"

import matter from "gray-matter"

import {
	altMatchesVerifiedPhoto,
	isUnverifiedPhoto,
	looksLikeStockPhotoAlt,
	nativePhotoSize,
	photoAlt,
	resolveVerifiedPhoto,
	VERIFIED_PHOTOS,
} from "../../lib/verified-photos"

function walkMarkdown(dir: string, files: string[] = []) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) walkMarkdown(full, files)
		else if (entry.name.endsWith(".md")) files.push(full)
	}
	return files
}

test("wordpress, AI, and illustrated files remap to real Wade photography", () => {
	assert.equal(
		resolveVerifiedPhoto(
			"/images/wordpress/ai-engineered-septic-systems-santa-cruz-county-e7ee4c.webp",
			{ category: "Septic", slug: "engineered-septic-system-installation" },
		).startsWith("/images/work/"),
		true,
	)
	assert.equal(
		isUnverifiedPhoto(
			"/images/wordpress/close-up-view-of-an-industrial-plumbing-system-featuring-a-pressure-gauge-and-steel-pipes-040c6c.webp",
		),
		true,
	)
	const plumberSwap = resolveVerifiedPhoto(
		"/images/locations/santa-cruz-plumber.webp",
		{ slug: "capitola-ca-plumbing-septic-services" },
	)
	assert.ok(
		plumberSwap === VERIFIED_PHOTOS.river ||
			plumberSwap === VERIFIED_PHOTOS.redwoods,
		plumberSwap,
	)
	assert.equal(
		isUnverifiedPhoto("/images/services/septic-pumping-illustration.webp"),
		true,
	)
	assert.equal(
		resolveVerifiedPhoto("/images/work/precision-valve-installation.webp"),
		"/images/work/precision-valve-installation.webp",
	)
})

test("small native photos are not used as hero or card fills", () => {
	const completed = resolveVerifiedPhoto(VERIFIED_PHOTOS.completedTanks, {
		category: "Septic",
		slug: "engineered-septic-system-installation",
		role: "hero",
	})
	assert.notEqual(completed, VERIFIED_PHOTOS.completedTanks)
	assert.ok((nativePhotoSize(completed)?.width ?? 0) >= 640)

	const detail = resolveVerifiedPhoto(VERIFIED_PHOTOS.completedTanks, {
		role: "detail",
	})
	assert.equal(detail, VERIFIED_PHOTOS.completedTanks)
	assert.deepEqual(nativePhotoSize(detail), { width: 480, height: 360 })
})

test("verified photos do not keep stock-scene alt text", () => {
	assert.equal(
		looksLikeStockPhotoAlt("Warning sign on a wooden post"),
		true,
	)
	assert.equal(
		altMatchesVerifiedPhoto(
			VERIFIED_PHOTOS.valve,
			"Warning sign on a wooden post",
		),
		false,
	)
	assert.equal(
		altMatchesVerifiedPhoto(
			VERIFIED_PHOTOS.valve,
			photoAlt(VERIFIED_PHOTOS.valve) ?? "",
		),
		true,
	)

	const files = walkMarkdown("content")
	const markdownImage = /!\[([^\]]*)\]\((\/images\/[^)\s]+)\)/g
	for (const file of files) {
		const source = readFileSync(file, "utf8")
		const { data, content } = matter(source)
		if (typeof data.image === "string" && typeof data.imageAlt === "string") {
			assert.equal(
				altMatchesVerifiedPhoto(data.image, data.imageAlt),
				true,
				`${file} featured alt still describes a different photo: ${data.imageAlt}`,
			)
		}
		for (const match of content.matchAll(markdownImage)) {
			assert.equal(
				altMatchesVerifiedPhoto(match[2]!, match[1] ?? ""),
				true,
				`${file} markdown alt still describes a different photo: ${match[1]}`,
			)
		}
	}
})

test("committed markdown no longer points at stock, AI, or illustrated photos", () => {
	const files = walkMarkdown("content")
	assert.ok(files.length > 80, `expected a full content tree, got ${files.length}`)
	for (const file of files) {
		const source = readFileSync(file, "utf8")
		assert.equal(
			isUnverifiedPhoto(source) ||
				/\/images\/wordpress\//.test(source) ||
				/santa-cruz-plumber\.webp/.test(source) ||
				/septic-pumping-illustration/.test(source),
			false,
			`${file} still references an unverified photo`,
		)
	}
})
