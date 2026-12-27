import type { PageMetadata } from "@/lib/page-metadata"
import Link from "@/components/app-link"

import { createFileRoute } from "@tanstack/react-router"

import { seoHead } from "@/lib/head"
import { asSearchString } from "@/lib/http"

export const Route = createFileRoute("/_site/expert-tips")({
	head: () => seoHead(metadata),
	validateSearch: (search: Record<string, unknown>) => ({
		category: asSearchString(search.category),
		page: asSearchString(search.page),
		sort: asSearchString(search.sort),
		tips: asSearchString(search.tips),
	}),
	loader: async () => {
		const posts = await getCollection("posts")
		const ranked = await loadRankedArchiveItems("tip")
		return { posts, ranked }
	},
	component: ExpertTipsPage,
})

import { ContactCta } from "@/components/contact-cta"
import { ContentHero } from "@/components/content-hero"
import { GuideDirectory } from "@/components/guide-directory"
import { JsonLd } from "@/components/json-ld"
import {
	loadRankedArchiveItems,
	RankedContentArchive,
} from "@/components/ranked-content-archive"
import { TipsSignupSlot } from "@/components/tips-signup-slot"
import { TipTopicLinks } from "@/components/tip-topic-links"
import { getCollection } from "@/lib/content"
import {
	breadcrumbJsonLd,
	buildPageMetadata,
	collectionPageJsonLd,
} from "@/lib/seo"

const description =
	"Practical plumbing and septic education for Santa Cruz County homeowners from Wade's licensed local team. Quotes are free."

export const metadata: PageMetadata = buildPageMetadata({
	title: "Expert Plumbing & Septic Tips",
	description,
	pathname: "/expert-tips",
	image: "/images/team/byron-working.webp",
	eyebrow: "Homeowner guides",
})

function ExpertTipsPage() {
	const { posts, ranked } = Route.useLoaderData()
	const searchParams = Route.useSearch()

	return (
		<main id="main-content">
			<ContentHero
				description="Practical plumbing and septic education from the people doing the work. Straight answers, useful maintenance guidance, and local insight."
				eyebrow="Homeowner guides"
				image="/images/team/byron-working.webp"
				imageAlt="Professional plumbing maintenance"
				indexKind="tip"
				title="Expert Tips"
				variant="index"
			/>

			<TipTopicLinks />

			<nav
				aria-label="Leaks and Logic videos"
				className="container-shell pt-[var(--space-grid)]"
			>
				<p className="text-muted-foreground max-w-3xl text-sm leading-relaxed">
					Plumber Byron Wade publishes a YouTube plumbing education series on{" "}
					<Link
						prefetch={false}
						className="text-link font-semibold"
						href={"/leaks-and-logic"}
					>
						Leaks & Logic
					</Link>
					, with a matching written guide for each video. For side-by-side
					choices (septic type, water heaters, drains, piping, and sewer
					replacement), see the{" "}
					<Link
						prefetch={false}
						className="text-link font-semibold"
						href={"/compare"}
					>
						compare guides
					</Link>
					.
				</p>
			</nav>

			<GuideDirectory
				guides={posts.map((item) => ({
					slug: item.slug,
					title: item.title,
					category: item.category,
					noindex: item.noindex,
				}))}
			/>

			<RankedContentArchive
				items={ranked}
				allLabel="All guides"
				emptyLabel="No guides in this category."
				noun={{ singular: "guide", plural: "guides" }}
				pageSize={10}
				pathname="/expert-tips"
				searchParams={searchParams}
				variant="tip"
			/>

			<TipsSignupSlot pathname="/expert-tips" searchParams={searchParams} />
			<ContactCta title="Have a plumbing or septic question?" />
			<JsonLd
				data={[
					collectionPageJsonLd({
						name: "Expert Plumbing & Septic Tips",
						description,
						pathname: "/expert-tips",
						items: posts.map((item) => ({
							name: item.title,
							path: `/${item.slug}`,
						})),
					}),
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "Expert Tips", path: "/expert-tips" },
					]),
				]}
			/>
		</main>
	)
}
