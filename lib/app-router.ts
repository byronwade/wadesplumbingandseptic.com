"use client"

import { useNavigate, useRouterState } from "@tanstack/react-router"

export function useAppRouter() {
	const navigate = useNavigate()
	return {
		push(href: string) {
			void navigate({ to: href as never })
		},
		replace(href: string, options?: { scroll?: boolean }) {
			void navigate({
				to: href as never,
				replace: true,
				resetScroll: options?.scroll !== false,
			})
		},
	}
}

export function useAppPathname() {
	return useRouterState({
		select: (state) => state.location.pathname,
	})
}
