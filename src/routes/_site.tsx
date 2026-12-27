import { Outlet, createFileRoute } from "@tanstack/react-router"

import { MobileCallBar } from "@/components/mobile-call-bar"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const Route = createFileRoute("/_site")({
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
