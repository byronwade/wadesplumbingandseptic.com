import { JsonLdInsert } from "@/components/json-ld-insert"
import { serializeJsonLd, stashJsonLd } from "@/lib/json-ld-stash"

/**
 * Server wrapper: stash the serialized graph, then let the client hook insert
 * a single script tag. Passing `data` across the client boundary would copy
 * the graph into the RSC payload.
 */
export function JsonLd({ data }: { data: unknown }) {
	const id = stashJsonLd(serializeJsonLd(data))
	return <JsonLdInsert id={id} />
}
