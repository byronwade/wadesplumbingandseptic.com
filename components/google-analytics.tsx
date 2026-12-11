import { GaLeadListener } from "@/components/ga-lead-listener"
import { gaLoaderSrc, resolveGaMeasurementId } from "@/lib/ga"

/**
 * Site-wide GA4 using Google's async gtag snippet.
 *
 * next/script afterInteractive and @next/third-parties GoogleAnalytics both
 * inject the loader after hydration and return null during SSR, so a curl of
 * the HTML would not include the measurement ID. This async script is the
 * documented Google snippet: it is in the document, and it is not
 * render-blocking.
 */
export function GoogleAnalytics() {
	const gaId = resolveGaMeasurementId()
	const loaderSrc = gaLoaderSrc(gaId)

	return (
		<>
			<script async src={loaderSrc} />
			<script
				id="ga4-config"
				dangerouslySetInnerHTML={{
					__html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
				}}
			/>
			<GaLeadListener />
		</>
	)
}
