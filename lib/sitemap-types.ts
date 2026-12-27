export type SitemapChangeFrequency =
	"always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"

export type SitemapEntry = {
	url: string
	lastModified?: string | Date
	changeFrequency?: SitemapChangeFrequency
	priority?: number
	images?: string[]
}
