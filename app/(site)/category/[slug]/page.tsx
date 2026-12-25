import type { Metadata } from "next"
import { cacheLife, cacheTag } from "next/cache"
import { notFound } from "next/navigation"

import { ArticleArchive } from "@/components/article-archive"
import { JsonLd } from "@/components/json-ld"
import { getCollection, taxonomySlug } from "@/lib/content"
import {
	postCategoryAliases,
	postCategoryArchiveDescription,
	postCategoryArchiveImage,
	postCategoryArchiveLabel,
	postCategoryArchiveTitle,
} from "@/lib/post-categories"
import { getRelatedForTopic } from "@/lib/related-content"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"

export async function generateStaticParams() {
	const posts = await getCollection("posts")
	const slugs = posts.map((post) =>
		taxonomySlug(post.category ?? "Expert Tips"),
	)

	return [...new Set([...slugs, ...Object.keys(postCategoryAliases)])].map(
		(slug) => ({
			slug,
		}),
	)
}

async function postsForCategory(slug: string) {
	const posts = await getCollection("posts")
	const aliasLabels = postCategoryAliases[slug] ?? []

	return posts.filter((post) => {
		const category = post.category ?? "Expert Tips"
		return taxonomySlug(category) === slug || aliasLabels.includes(category)
	})
}

function categoryCopy(slug: string, fallbackLabel: string) {
	const label = postCategoryArchiveLabel(slug, fallbackLabel)
	return {
		label,
		title: postCategoryArchiveTitle(slug, label),
		description: postCategoryArchiveDescription(slug, label),
	}
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>
}): Promise<Metadata> {
	const { slug } = await params
	const posts = await postsForCategory(slug)

	if (!posts.length) return {}

	const { title, description } = categoryCopy(
		slug,
		posts[0]?.category ?? "Expert Tips",
	)

	return buildPageMetadata({
		title,
		description,
		pathname: `/category/${slug}`,
		image: postCategoryArchiveImage,
		eyebrow: "Expert Tips",
	})
}

async function getCategoryArchiveData(slug: string) {
	"use cache"
	cacheTag("content:posts", `content:category:${slug}`)
	cacheLife("max")

	const posts = await postsForCategory(slug)
	if (!posts.length) return null

	const copy = categoryCopy(slug, posts[0]?.category ?? "Expert Tips")
	const related = await getRelatedForTopic(
		{
			label: copy.label,
			description: copy.description,
			categories: postCategoryAliases[slug] ?? [copy.label],
			keywords: [copy.label, slug.replaceAll("-", " ")],
			excludeSlugs: posts.map((post) => post.slug),
		},
		{ posts: 3, services: 3 },
	)

	return { posts, related, ...copy }
}

async function CategoryArchive({
	slug,
	searchParams,
}: {
	slug: string
	searchParams: Promise<{
		category?: string | string[]
		page?: string | string[]
		sort?: string | string[]
		tips?: string | string[]
	}>
}) {
	const data = await getCategoryArchiveData(slug)
	if (!data) return null

	const pathname = `/category/${slug}`

	return (
		<>
			<ArticleArchive
				description={data.description}
				pathname={pathname}
				posts={data.posts}
				related={data.related}
				searchParams={searchParams}
				title={data.title}
			/>
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: data.title,
						description: data.description,
						pathname,
						items: data.posts.map((post) => ({
							name: post.title,
							path: `/${post.slug}`,
						})),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "Expert Tips", path: "/expert-tips" },
						{ name: data.title, path: pathname },
					]),
				]}
			/>
		</>
	)
}

export default async function CategoryPage({
	params,
	searchParams,
}: {
	params: Promise<{ slug: string }>
	searchParams: Promise<{
		category?: string | string[]
		page?: string | string[]
		sort?: string | string[]
		tips?: string | string[]
	}>
}) {
	const { slug } = await params
	const posts = await postsForCategory(slug)

	if (!posts.length) notFound()

	return <CategoryArchive searchParams={searchParams} slug={slug} />
}
