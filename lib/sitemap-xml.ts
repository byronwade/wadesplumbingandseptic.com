import type { SitemapEntry } from "@/lib/sitemap-types"

function xmlEscape(value: string) {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
}

function lastmod(value: string | Date | undefined) {
	if (!value) return undefined
	const raw = value instanceof Date ? value.toISOString() : String(value)
	const day = raw.slice(0, 10)
	return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined
}

export function sitemapXml(entries: SitemapEntry[]) {
	const urls = entries
		.map((entry) => {
			const day = lastmod(entry.lastModified)
			const images = (entry.images ?? [])
				.map(
					(image) =>
						`    <image:image><image:loc>${xmlEscape(image)}</image:loc></image:image>`,
				)
				.join("\n")
			return [
				"  <url>",
				`    <loc>${xmlEscape(entry.url)}</loc>`,
				day ? `    <lastmod>${day}</lastmod>` : undefined,
				entry.changeFrequency
					? `    <changefreq>${entry.changeFrequency}</changefreq>`
					: undefined,
				entry.priority !== undefined
					? `    <priority>${entry.priority.toFixed(1)}</priority>`
					: undefined,
				images || undefined,
				"  </url>",
			]
				.filter(Boolean)
				.join("\n")
		})
		.join("\n")

	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`
}
