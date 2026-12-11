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

/** True when rendered HTML includes the GA4 measurement ID and gtag loader. */
export function htmlIncludesGa4Tag(
	html: string,
	measurementId = DEFAULT_GA_MEASUREMENT_ID,
) {
	return html.includes(measurementId) && html.includes(`${GTAG_HOST}/gtag/js`)
}
