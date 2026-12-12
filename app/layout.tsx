import type { Metadata, Viewport } from "next"

import { AppCommandShell } from "@/components/app-command-shell"
import { GoogleAnalytics } from "@/components/google-analytics"
import { SiteJsonLd } from "@/components/site-json-ld"
import { OfficeHoursScript } from "@/components/office-hours-script"
import { ThemeScript } from "@/components/theme-script"
import { ICON_SPRITE_HREF } from "@/lib/icon-sprite-id"
import { TITLE_SUFFIX } from "@/lib/seo"
import { siteConfig } from "@/lib/site"

export const metadata: Metadata = {
	metadataBase: new URL(siteConfig.url),
	title: {
		default: "Wade's Plumbing & Septic",
		template: `%s${TITLE_SUFFIX}`,
	},
	description: siteConfig.description,
	applicationName: siteConfig.name,
	alternates: {
		canonical: "/",
	},
	openGraph: {
		type: "website",
		locale: "en_US",
		siteName: siteConfig.name,
		title: siteConfig.name,
		description: siteConfig.description,
		url: siteConfig.url,
	},
	twitter: {
		card: "summary_large_image",
		title: siteConfig.name,
		description: siteConfig.description,
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			"max-image-preview": "large",
			"max-snippet": -1,
			"max-video-preview": -1,
		},
	},
	icons: {
		icon: "/icon.svg",
		apple: "/images/brand/apple-touch-icon.png",
	},
	manifest: "/manifest.webmanifest",
}

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	themeColor: "#0a0a0a",
}

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" suppressHydrationWarning className="dark">
			<head>
				{/*
				  Stable public URL so the face starts with the HTML, not after the
				  100KB stylesheet. crossOrigin is required or the preload is unused.
				*/}
				<link
					rel="preload"
					href="/fonts/inter-latin.woff2"
					as="font"
					type="font/woff2"
					crossOrigin="anonymous"
				/>
				<link
					rel="preload"
					href={ICON_SPRITE_HREF}
					as="image"
					type="image/svg+xml"
				/>
				<link rel="describedby" href={`${siteConfig.url}/llms.txt`} />
				<ThemeScript />
			</head>
			<body>
				<a
					className="bg-foreground text-background sr-only z-[100] rounded-br-lg p-3 focus:not-sr-only focus:fixed focus:top-0 focus:left-0"
					href="#main-content"
				>
					Skip to content
				</a>
				{children}
				{/*
				  NAP JSON-LD stays in the static HTML shell so AI crawlers that
				  do not wait on streamed Suspense still see one LocalBusiness.
				  hasOfferCatalog is an @id pointer. The full OfferCatalog node
				  (live service-page list, no #service ids) is emitted on home
				  and /services so it cannot drift from content/services.
				  Service pages keep their own bookable Service nodes.
				*/}
				<SiteJsonLd />
				<OfficeHoursScript />
				<GoogleAnalytics />
				<AppCommandShell />
			</body>
		</html>
	)
}
