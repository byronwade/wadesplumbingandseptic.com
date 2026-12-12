import { YOUTUBE_IMG_ORIGIN, YOUTUBE_NOCOOKIE_ORIGIN } from "./video"

/**
 * Site-wide CSP. Unspecified directives stay at the browser default so GA,
 * OpenFreeMap tiles, and Vercel preview tooling keep working. frame-src and
 * img-src are named so a P-trap (or later) YouTube facade can load
 * youtube-nocookie.com and i.ytimg.com without a third-party script.
 *
 * next.config.ts loads this file, so imports must be relative. The `@/`
 * alias is not resolved while Next compiles the config.
 */
export const CONTENT_SECURITY_POLICY = [
	"object-src 'none'",
	"base-uri 'self'",
	`frame-src 'self' ${YOUTUBE_NOCOOKIE_ORIGIN}`,
	`img-src 'self' data: blob: ${YOUTUBE_IMG_ORIGIN} https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://tiles.openfreemap.org`,
].join("; ")
