import { Outlet, createFileRoute } from "@tanstack/react-router"

import { MobileCallBar } from "@/components/mobile-call-bar"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { loadSiteFlags } from "@/lib/site-flags"

export const Route = createFileRoute("/_site")({
	loader: () => loadSiteFlags(),
	component: SiteChrome,
})

function SiteChrome() {
	return (
		<>
			<SiteHeader />
			<Outlet />
			<SiteFooter />
			<MobileCallBar />
		</>
	)
}
