import {
	HeadContent,
	Outlet,
	Scripts,
	createRootRoute,
} from "@tanstack/react-router"
import type { ReactNode } from "react"

import { AppCommandShell } from "@/components/app-command-shell"
import { DefaultCatchBoundary } from "@/components/default-catch-boundary"
import { GoogleAnalytics } from "@/components/google-analytics"
import { NotFoundPage } from "@/components/not-found-page"
import { OfficeHoursScript } from "@/components/office-hours-script"
import { SiteJsonLd } from "@/components/site-json-ld"
import { ThemeScript } from "@/components/theme-script"
import { siteConfig } from "@/lib/site"

import appCss from "../styles/globals.css?url"

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{ name: "theme-color", content: "#0a0a0a" },
			{ title: siteConfig.name },
			{ name: "description", content: siteConfig.description },
			{ name: "application-name", content: siteConfig.name },
			{ property: "og:type", content: "website" },
			{ property: "og:locale", content: "en_US" },
			{ property: "og:site_name", content: siteConfig.name },
			{ property: "og:title", content: siteConfig.name },
			{ property: "og:description", content: siteConfig.description },
			{ property: "og:url", content: siteConfig.url },
			{ name: "twitter:card", content: "summary_large_image" },
			{ name: "twitter:title", content: siteConfig.name },
			{ name: "twitter:description", content: siteConfig.description },
			{
				name: "robots",
				content: "index, follow",
			},
			{
				name: "googlebot",
				content:
					"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
			},
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{
				rel: "preload",
				href: "/fonts/inter-latin.woff2",
				as: "font",
				type: "font/woff2",
				crossOrigin: "anonymous",
			},
			{ rel: "describedby", href: `${siteConfig.url}/llms.txt` },
			{ rel: "icon", href: "/icon.svg" },
			{ rel: "apple-touch-icon", href: "/images/brand/apple-touch-icon.png" },
			{ rel: "manifest", href: "/manifest.webmanifest" },
		],
	}),
	errorComponent: DefaultCatchBoundary,
	notFoundComponent: () => <NotFoundPage />,
	shellComponent: RootDocument,
	component: RootComponent,
})

function RootComponent() {
	return <Outlet />
}

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning className="dark">
			<head>
				<HeadContent />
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
				<SiteJsonLd />
				<OfficeHoursScript />
				<GoogleAnalytics />
				<AppCommandShell />
				<Scripts />
			</body>
		</html>
	)
}
