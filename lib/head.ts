import type { PageMetadata } from "@/lib/page-metadata"
import { TITLE_SUFFIX } from "@/lib/seo"
import { siteConfig } from "@/lib/site"

type HeadTag = Record<string, string | undefined>

function resolveTitle(title: PageMetadata["title"], applyTemplate: boolean) {
	if (!title) return siteConfig.name
	if (typeof title === "string") {
		return applyTemplate ? `${title}${TITLE_SUFFIX}` : title
	}
	return title.absolute
}

function robotsContent(
	robots: NonNullable<PageMetadata["robots"]>,
	kind: "robots" | "googleBot",
) {
	const source = kind === "googleBot" ? robots.googleBot : robots
	if (!source) return undefined
	const parts: string[] = []
	if (source.index === false) parts.push("noindex")
	else if (source.index === true) parts.push("index")
	if (source.follow === false) parts.push("nofollow")
	else if (source.follow === true) parts.push("follow")
	if (kind === "googleBot" && robots.googleBot) {
		const bot = robots.googleBot
		if (bot["max-image-preview"]) {
			parts.push(`max-image-preview:${bot["max-image-preview"]}`)
		}
		if (bot["max-snippet"] !== undefined) {
			parts.push(`max-snippet:${bot["max-snippet"]}`)
		}
		if (bot["max-video-preview"] !== undefined) {
			parts.push(`max-video-preview:${bot["max-video-preview"]}`)
		}
	}
	return parts.length ? parts.join(", ") : undefined
}

function absoluteMetaUrl(value: string | undefined) {
	if (!value) return undefined
	if (value.startsWith("http")) return value
	if (value === "/") return siteConfig.url
	return `${siteConfig.url}${value.startsWith("/") ? value : `/${value}`}`
}

/**
 * Convert `buildPageMetadata` output into TanStack Start `head()` tags.
 */
export function seoHead(
	metadata: PageMetadata,
	options: { applyTitleTemplate?: boolean } = {},
) {
	const applyTitleTemplate = options.applyTitleTemplate ?? true
	const title = resolveTitle(metadata.title, applyTitleTemplate)
	const canonical = metadata.alternates?.canonical
		? absoluteMetaUrl(metadata.alternates.canonical)
		: undefined
	const ogImages = metadata.openGraph?.images ?? []
	const twitterImages = metadata.twitter?.images ?? []
	const markdownType = metadata.alternates?.types?.["text/markdown"]

	const meta: HeadTag[] = [
		{ title },
		metadata.description
			? { name: "description", content: metadata.description }
			: undefined,
		metadata.applicationName
			? { name: "application-name", content: metadata.applicationName }
			: undefined,
		metadata.openGraph?.title
			? { property: "og:title", content: metadata.openGraph.title }
			: { property: "og:title", content: title },
		metadata.openGraph?.description
			? {
					property: "og:description",
					content: metadata.openGraph.description,
				}
			: metadata.description
				? { property: "og:description", content: metadata.description }
				: undefined,
		{
			property: "og:url",
			content: metadata.openGraph?.url ?? canonical ?? siteConfig.url,
		},
		{
			property: "og:type",
			content: metadata.openGraph?.type ?? "website",
		},
		{
			property: "og:locale",
			content: metadata.openGraph?.locale ?? "en_US",
		},
		{
			property: "og:site_name",
			content: metadata.openGraph?.siteName ?? siteConfig.name,
		},
		...ogImages.flatMap((image) => {
			const url = absoluteMetaUrl(image.url) ?? image.url
			const tags: HeadTag[] = [{ property: "og:image", content: url }]
			if (image.width) {
				tags.push({
					property: "og:image:width",
					content: String(image.width),
				})
			}
			if (image.height) {
				tags.push({
					property: "og:image:height",
					content: String(image.height),
				})
			}
			if (image.alt) {
				tags.push({ property: "og:image:alt", content: image.alt })
			}
			return tags
		}),
		{
			name: "twitter:card",
			content: metadata.twitter?.card ?? "summary_large_image",
		},
		{
			name: "twitter:title",
			content: metadata.twitter?.title ?? title,
		},
		metadata.twitter?.description
			? {
					name: "twitter:description",
					content: metadata.twitter.description,
				}
			: metadata.description
				? { name: "twitter:description", content: metadata.description }
				: undefined,
		...twitterImages.map((image) => ({
			name: "twitter:image",
			content: absoluteMetaUrl(image) ?? image,
		})),
	].filter((tag): tag is HeadTag => Boolean(tag))

	const robots = metadata.robots
		? robotsContent(metadata.robots, "robots")
		: undefined
	if (robots) meta.push({ name: "robots", content: robots })
	const googleBot = metadata.robots
		? robotsContent(metadata.robots, "googleBot")
		: undefined
	if (googleBot) meta.push({ name: "googlebot", content: googleBot })

	const links: HeadTag[] = []
	if (canonical) links.push({ rel: "canonical", href: canonical })
	if (markdownType) {
		links.push({
			rel: "alternate",
			type: "text/markdown",
			href: absoluteMetaUrl(markdownType),
		})
	}

	return { meta, links }
}
