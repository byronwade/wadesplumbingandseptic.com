import { JsonLd } from "@/components/json-ld"
import { sitewideJsonLd } from "@/lib/seo"

/**
 * NAP + hours on every HTML shell. OfferCatalog and town Places are
 * `{ "@id" }` pointers; /services and /service-areas emit the full nodes.
 */
export function SiteJsonLd() {
	return <JsonLd data={sitewideJsonLd()} />
}
