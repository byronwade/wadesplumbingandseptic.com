import type { ComponentProps, ReactNode } from "react"

type AnchorProps = Omit<ComponentProps<"a">, "href">

export type AppLinkProps = AnchorProps & {
	href: string
	prefetch?: boolean
	replace?: boolean
	scroll?: boolean
	children?: ReactNode
}

/**
 * Drop-in replacement for `next/link`. Internal paths are ordinary anchors so
 * splat content URLs, isolated SSR tests, and markdown-rendered hrefs work
 * without a TanStack Router context.
 */
export function Link(props: AppLinkProps) {
	const { href, children, ...rest } = props
	delete rest.prefetch
	delete rest.replace
	delete rest.scroll
	return (
		<a href={href} {...rest}>
			{children}
		</a>
	)
}

export default Link
