import { createServerFn } from "@tanstack/react-start"
import { notFound } from "@tanstack/react-router"

import { loadArticleArchive } from "@/components/article-archive"
import { loadRankedArchiveItems } from "@/components/ranked-content-archive"
import { toArchiveItem } from "@/lib/archive"
import {
	getCollection,
	getDocument,
	resolvePageOrPost,
	taxonomySlug,
	type Collection,
	type ContentDocument,
} from "@/lib/content"
import { getGlossaryTerm, getGlossaryTerms } from "@/lib/glossary"
import type { GlossaryTopic } from "@/lib/glossary/types"
import { getLiveViewStats, rankItemsWithLiveStats } from "@/lib/page-views/live"
import type { ArchiveSort } from "@/lib/page-views/ranking"
import {
	postCategoryAliases,
	postCategoryArchiveDescription,
	postCategoryArchiveLabel,
	postCategoryArchiveTitle,
} from "@/lib/post-categories"
import {
	getRelatedForPost,
	getRelatedForService,
	getRelatedForTopic,
} from "@/lib/related-content"
import {
	serviceCategories,
	type ServiceCategorySlug,
} from "@/lib/service-categories"

export const fetchCollection = createServerFn({ method: "GET" })
	.validator((data: Collection) => data)
	.handler(async ({ data }) => getCollection(data))

export const fetchDocument = createServerFn({ method: "GET" })
	.validator((data: { collection: Collection; slug: string }) => data)
	.handler(async ({ data }) => getDocument(data.collection, data.slug))

export const loadRankedArchive = createServerFn({ method: "GET" })
	.validator(
		(data: {
			variant: "service" | "tip"
			sort?: ArchiveSort
			locked?: boolean
		}) => data,
	)
	.handler(async ({ data }) =>
		loadRankedArchiveItems(
			data.variant,
			data.sort ?? "default",
			data.locked ?? false,
		),
	)

export const loadServicesHub = createServerFn({ method: "GET" }).handler(
	async () => {
		const services = await getCollection("services")
		const ranked = await loadRankedArchiveItems("service")
		return { services, ranked }
	},
)

export const loadExpertTipsHub = createServerFn({ method: "GET" }).handler(
	async () => {
		const posts = await getCollection("posts")
		const ranked = await loadRankedArchiveItems("tip")
		return { posts, ranked }
	},
)

export const loadRankedServicesArchive = createServerFn({ method: "GET" })
	.validator((data: { sort: ArchiveSort }) => data)
	.handler(async ({ data }) => {
		const ranked = await loadRankedArchiveItems("service", data.sort, true)
		return { ranked }
	})

export const loadRankedTipsArchive = createServerFn({ method: "GET" })
	.validator((data: { sort: ArchiveSort }) => data)
	.handler(async ({ data }) => {
		const [ranked, guides] = await Promise.all([
			loadRankedArchiveItems("tip", data.sort, true),
			getCollection("posts"),
		])
		return { ranked, guides }
	})

async function getRelatedForDocument(
	document: ContentDocument,
	isPost: boolean,
) {
	if (isPost) return getRelatedForPost(document)
	if (document.slug.startsWith("service-area/")) {
		return getRelatedForTopic(
			{
				label: document.title,
				description: document.description,
				keywords: [
					document.slug.replaceAll("-", " "),
					"plumbing",
					"septic",
					...(document.slug.includes("santa-cruz") ? ["santa cruz"] : []),
				],
				excludeSlugs: [document.slug],
			},
			{ posts: 4, services: 3 },
		)
	}
	return undefined
}

export const loadMarkdownPage = createServerFn({ method: "GET" })
	.validator((data: string) => data)
	.handler(async ({ data: slug }) => {
		const resolved = await resolvePageOrPost(slug)
		if (!resolved) throw notFound()
		const related = await getRelatedForDocument(
			resolved.document,
			resolved.isPost,
		)
		const viewStats = resolved.isPost
			? await getLiveViewStats("tip", resolved.document.slug)
			: undefined
		return { resolved, related, viewStats }
	})

export const loadServiceOffering = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => data)
	.handler(async ({ data }) => {
		const service = await getDocument("services", data.slug)
		if (!service) throw notFound()
		const [related, viewStats] = await Promise.all([
			getRelatedForService(service),
			getLiveViewStats("service", service.slug),
		])
		return { service, related, viewStats }
	})

function categoryCopy(slug: string, fallbackLabel: string) {
	const label = postCategoryArchiveLabel(slug, fallbackLabel)
	return {
		label,
		title: postCategoryArchiveTitle(slug, label),
		description: postCategoryArchiveDescription(slug, label),
	}
}

export const loadCategoryArchive = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => data)
	.handler(async ({ data }) => {
		const posts = await getCollection("posts")
		const aliasLabels = postCategoryAliases[data.slug] ?? []
		const matched = posts.filter((post) => {
			const category = post.category ?? "Expert Tips"
			return (
				taxonomySlug(category) === data.slug || aliasLabels.includes(category)
			)
		})
		if (!matched.length) throw notFound()
		const copy = categoryCopy(data.slug, matched[0]?.category ?? "Expert Tips")
		const [related, archive] = await Promise.all([
			getRelatedForTopic(
				{
					label: copy.label,
					description: copy.description,
					categories: postCategoryAliases[data.slug] ?? [copy.label],
					keywords: [copy.label, data.slug.replaceAll("-", " ")],
					excludeSlugs: matched.map((post) => post.slug),
				},
				{ posts: 3, services: 3 },
			),
			loadArticleArchive(matched),
		])
		return { posts: matched, related, copy, archive }
	})

export const loadTagArchive = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => data)
	.handler(async ({ data }) => {
		const posts = await getCollection("posts")
		const matched = posts.filter((post) =>
			post.tags?.some((tag) => taxonomySlug(tag) === data.slug),
		)
		if (!matched.length) throw notFound()
		const label =
			matched[0]?.tags?.find((tag) => taxonomySlug(tag) === data.slug) ??
			data.slug.replaceAll("-", " ")
		const [related, archive] = await Promise.all([
			getRelatedForTopic(
				{
					label,
					description: `Helpful Wade's articles filed under ${label}.`,
					tags: [label],
					keywords: [label, data.slug.replaceAll("-", " ")],
					excludeSlugs: matched.map((post) => post.slug),
				},
				{ posts: 3, services: 3 },
			),
			loadArticleArchive(matched),
		])
		return { matched, label, related, archive }
	})

function isServiceCategorySlug(slug: string): slug is ServiceCategorySlug {
	return slug in serviceCategories
}

export const loadServiceCategory = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => data)
	.handler(async ({ data }) => {
		if (!isServiceCategorySlug(data.slug)) throw notFound()
		const category = serviceCategories[data.slug]
		const services = (await getCollection("services")).filter(
			(service) => service.category === category.contentCategory,
		)
		const [related, items] = await Promise.all([
			getRelatedForTopic(
				{
					label: category.label,
					description: category.description,
					categories: [category.contentCategory],
					keywords: [
						category.label,
						category.contentCategory,
						data.slug.replaceAll("-", " "),
					],
					excludeSlugs: services.map((service) => service.slug),
				},
				{ posts: 3, services: 3 },
			),
			rankItemsWithLiveStats(
				services.map((service) =>
					toArchiveItem(
						service,
						`/service-offerings/${service.slug}`,
						service.category ?? category.contentCategory,
					),
				),
				"service",
			),
		])
		return { category, services, related, items }
	})

export const loadGlossaryTermPage = createServerFn({ method: "GET" })
	.validator((data: { topic: GlossaryTopic; slug: string }) => data)
	.handler(async ({ data }) => {
		const [term, allTerms] = await Promise.all([
			getGlossaryTerm(data.topic, data.slug),
			getGlossaryTerms(data.topic),
		])
		if (!term) throw notFound()
		const relatedTerms = term.relatedTermSlugs
			.map((relatedSlug) => allTerms.find((item) => item.slug === relatedSlug))
			.filter((item): item is NonNullable<typeof item> => Boolean(item))
		const relatedServices = (
			await Promise.all(
				term.relatedServiceSlugs.map(async (serviceSlug) => {
					const service = await getDocument("services", serviceSlug)
					return service ? { slug: service.slug, title: service.title } : null
				}),
			)
		).filter((item): item is NonNullable<typeof item> => Boolean(item))
		return { term, relatedTerms, relatedServices }
	})
