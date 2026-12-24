export type GlossaryTopic = "plumbing" | "septic"

export type GlossaryTerm = {
	slug: string
	term: string
	alsoKnownAs?: string[]
	/** Card + meta description (120 to 155 characters). */
	shortDefinition: string
	/** Primary definition body (plain text paragraphs separated by blank lines). */
	definition: string
	/** Local Santa Cruz / Central Coast relevance. */
	localContext: string
	/** Practical homeowner takeaway. */
	homeownerTip: string
	relatedServiceSlugs: string[]
	/** Other term slugs in the same topic. */
	relatedTermSlugs: string[]
	/** Optional Expert Tips walkthrough linked from the term page. */
	relatedGuides?: Array<{
		href: string
		title: string
		lead: string
	}>
}

export type GlossaryHub = {
	topic: GlossaryTopic
	/** Visible H1 and breadcrumb label. */
	title: string
	/** SERP title: Santa Cruz County local intent, fits 60 chars with brand suffix. */
	metaTitle: string
	eyebrow: string
	description: string
	intro: string[]
	image: string
	imageAlt: string
	/** Calendar day the term source file last changed. Sitemap lastmod. */
	updated: string
}
