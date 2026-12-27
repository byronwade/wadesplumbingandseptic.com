import "@tanstack/react-start"
import { createRouter } from "@tanstack/react-router"

import { DefaultCatchBoundary } from "@/components/default-catch-boundary"
import { NotFoundPage } from "@/components/not-found-page"

import { routeTree } from "./routeTree.gen"

export function getRouter() {
	const router = createRouter({
		routeTree,
		trailingSlash: "never",
		defaultPreload: "intent",
		defaultErrorComponent: DefaultCatchBoundary,
		defaultNotFoundComponent: () => <NotFoundPage />,
		scrollRestoration: true,
	})

	return router
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>
	}
}
