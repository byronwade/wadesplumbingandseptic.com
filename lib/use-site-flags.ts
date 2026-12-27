import { getRouteApi } from "@tanstack/react-router"

import type { SiteFlags } from "@/lib/site-flags"

const siteRoute = getRouteApi("/_site")

export function useSiteFlags(): SiteFlags {
	return siteRoute.useLoaderData()
}
