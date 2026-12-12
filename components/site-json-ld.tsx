import { JsonLd } from "@/components/json-ld"
import { localBusinessJsonLd, websiteJsonLd } from "@/lib/seo"

/**
 * NAP + hours on every HTML shell. The 48-service OfferCatalog is a
 * `{ "@id" }` pointer; homepage and /services emit the full node.
 */
export function SiteJsonLd() {
	return (
		<JsonLd
			data={[
				websiteJsonLd(),
				localBusinessJsonLd(undefined, { offerCatalog: "ref" }),
			]}
		/>
	)
}
