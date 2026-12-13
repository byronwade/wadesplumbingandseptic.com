import { GaLeadListener } from "@/components/ga-lead-listener"
import { gaBootScript, resolveGaMeasurementId } from "@/lib/ga"

/**
 * Site-wide GA4. The measurement ID and gtag.js URL stay in the HTML so a
 * curl of the document still proves the tag is present.
 *
 * next/script afterInteractive injects after hydration and returns null
 * during SSR, so CI would not see the ID. An immediate async src also
 * competes with LCP (~200KB unused JS, legacy-js audit). This boot script
 * queues gtag() now and downloads the library after window load plus idle,
 * or on first input, whichever comes first.
 */
export function GoogleAnalytics() {
	const gaId = resolveGaMeasurementId()

	return (
		<>
			<script
				id="ga4-config"
				dangerouslySetInnerHTML={{
					__html: gaBootScript(gaId),
				}}
			/>
			<GaLeadListener />
		</>
	)
}
