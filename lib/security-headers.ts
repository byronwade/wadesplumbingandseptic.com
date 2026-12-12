import { YOUTUBE_IMG_ORIGIN, YOUTUBE_NOCOOKIE_ORIGIN } from "./video"

/**
 * Site-wide CSP. Unspecified directives stay at the browser default so GA
 * scripts keep working. frame-src and img-src name youtube-nocookie.com,
 * i.ytimg.com, and vercel.live / vercel.com so the lite embed and the
 * Vercel preview toolbar can load without a third-party script on first paint.
 *
 * next.config.ts loads this file, so imports must be relative. The `@/`
 * alias is not resolved while Next compiles the config.
 */
export const CONTENT_SECURITY_POLICY = [
	"object-src 'none'",
	"base-uri 'self'",
	`frame-src 'self' ${YOUTUBE_NOCOOKIE_ORIGIN} https://vercel.live`,
	`img-src 'self' data: blob: ${YOUTUBE_IMG_ORIGIN} https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://tiles.openfreemap.org https://vercel.live https://vercel.com`,
].join("; ")
