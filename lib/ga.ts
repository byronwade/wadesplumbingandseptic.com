/** Production GA4 measurement ID. Public by design; not a secret. */
export const DEFAULT_GA_MEASUREMENT_ID = "G-0XZEMVRJF1"

const GTAG_HOST = "www.googletagmanager.com"

/**
 * Hardcoded production ID, optionally overridden by NEXT_PUBLIC_GA_ID.
 * Production does not require an env var; an empty override is ignored.
 */
export function resolveGaMeasurementId(envId = process.env.NEXT_PUBLIC_GA_ID) {
	const trimmed = envId?.trim()
	return trimmed || DEFAULT_GA_MEASUREMENT_ID
}

export function gaLoaderSrc(measurementId = resolveGaMeasurementId()) {
	return `https://${GTAG_HOST}/gtag/js?id=${measurementId}`
}

/**
 * Inline boot: queue gtag() immediately, fetch the library on first input
 * so ~200KB of GTM is not on the LCP critical path. The loader URL stays
 * in the HTML so crawlers and ci:google-analytics still see it.
 */
export function gaBootScript(measurementId = resolveGaMeasurementId()) {
	const src = gaLoaderSrc(measurementId)
	return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}');(function(src){function load(){if(window.__ga4loaded)return;window.__ga4loaded=1;var s=document.createElement('script');s.src=src;s.async=true;document.head.appendChild(s)}var ev=['pointerdown','keydown','scroll','touchstart'];for(var i=0;i<ev.length;i++)addEventListener(ev[i],load,{once:true,passive:true})})('${src}')`
}

/** True when rendered HTML includes the GA4 measurement ID and gtag loader. */
export function htmlIncludesGa4Tag(
	html: string,
	measurementId = DEFAULT_GA_MEASUREMENT_ID,
) {
	return html.includes(measurementId) && html.includes(`${GTAG_HOST}/gtag/js`)
}
