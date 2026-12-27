import contentIndexJson from "@/lib/generated/content-index.json"

import type { ContentConversion } from "@/lib/content-conversion"
import type { PostVideo } from "@/lib/video"

export type Collection = "pages" | "services" | "posts"

export type ContentImage = {
	src: string
	alt: string
	width: number
	height: number
	caption?: string
}

export type ContentDocument = {
	slug: string
	title: string
	/** Optional shorter hero heading; metadata and related cards keep title. */
	heroTitle?: string
	description: string
	content: string
	/** Page-specific end CTA parsed from WordPress-era markdown blocks. */
	conversion: ContentConversion
	category?: string
	date?: string
	updated?: string
	/**
	 * Calendar day of the last git commit that touched this file. Used for
	 * sitemap lastmod when frontmatter has no `updated` / `date`. Never file
	 * mtime: on a deploy that is the build clock, not an editorial date.
	 */
	sourceModified?: string
	image?: string
	imageAlt?: string
	eyebrow?: string
	order?: number
	featured?: boolean
	gallery?: ContentImage[]
	tags?: string[]
	noindex?: boolean
	/** Optional YouTube walkthrough rendered as a lite embed plus VideoObject. */
	video?: PostVideo
}

type ContentIndex = {
	pages: ContentDocument[]
	posts: ContentDocument[]
	services: ContentDocument[]
}

function bundledIndex(): ContentIndex {
	const data = contentIndexJson as ContentIndex
	if (data.pages.length + data.posts.length + data.services.length === 0) {
		throw new Error(
			"content-index.json is empty. Run npm run generate:content.",
		)
	}
	return data
}

export async function getCollection(
	collection: Collection,
): Promise<ContentDocument[]> {
	return bundledIndex()[collection]
}

export async function getDocument(collection: Collection, slug: string) {
	const docs = await getCollection(collection)
	return docs.find((document) => document.slug === slug)
}

export async function getPageOrPost(slug: string) {
	const [page, post] = await Promise.all([
		getDocument("pages", slug),
		getDocument("posts", slug),
	])
	return page ?? post
}

/** Resolve a page or post once, including which collection matched. */
export async function resolvePageOrPost(slug: string) {
	const [page, post] = await Promise.all([
		getDocument("pages", slug),
		getDocument("posts", slug),
	])

	if (page) return { document: page, isPost: false as const }
	if (post) return { document: post, isPost: true as const }
	return undefined
}

export function taxonomySlug(value: string) {
	return value
		.toLowerCase()
		.replace(/&/g, "and")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "")
}

export async function getAllRoutes() {
	const [pages, services, posts] = await Promise.all([
		getCollection("pages"),
		getCollection("services"),
		getCollection("posts"),
	])

	return { pages, services, posts }
}
