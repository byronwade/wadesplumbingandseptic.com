/**
 * Framework-free page metadata. `seoHead` turns this into TanStack Start head tags.
 */
export type PageTitle = string | { absolute: string }

export type PageRobots = {
	index?: boolean
	follow?: boolean
	googleBot?: {
		index?: boolean
		follow?: boolean
		"max-image-preview"?: "none" | "standard" | "large"
		"max-snippet"?: number
		"max-video-preview"?: number
	}
}

export type PageOpenGraphImage = {
	url: string
	width?: number
	height?: number
	alt?: string
}

export type PageMetadata = {
	title?: PageTitle
	description?: string
	applicationName?: string
	metadataBase?: URL
	alternates?: {
		canonical?: string
		types?: Record<string, string>
	}
	openGraph?: {
		type?: string
		locale?: string
		siteName?: string
		title?: string
		description?: string
		url?: string
		images?: PageOpenGraphImage[]
	}
	twitter?: {
		card?: string
		title?: string
		description?: string
		images?: string[]
	}
	robots?: PageRobots
	icons?: {
		icon?: string
		apple?: string
	}
	manifest?: string
}
