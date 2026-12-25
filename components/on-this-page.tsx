import { uniqueJumps, type PageJump } from "@/lib/page-jumps"
import { cn } from "@/lib/utils"

/**
 * Horizontal pill jump list for long service, town, and article pages.
 * Stays under the header so a phone visitor can skip 25 screens of prose.
 */
export function OnThisPage({
	items,
	hiddenOnDesktop = false,
}: {
	items: PageJump[]
	/** Posts use the aside on large screens; keep this bar out of desktop CSS. */
	hiddenOnDesktop?: boolean
}) {
	const jumps = uniqueJumps(items)
	if (jumps.length < 3) return null

	return (
		<nav
			aria-label="On this page"
			className={cn(
				"on-this-page border-border bg-background sticky top-[var(--header-h)] z-20 border-b",
				hiddenOnDesktop && "on-this-page-mobile lg:hidden",
			)}
		>
			<div className="container-shell flex items-center gap-[min(0.75rem,12px)] py-[min(0.625rem,10px)] sm:py-[min(0.75rem,12px)]">
				<p className="spec-label shrink-0">On this page</p>
				<ul className="on-this-page-scroller flex min-w-0 [scrollbar-width:none] items-center gap-[min(0.375rem,6px)] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden">
					{jumps.map((item) => (
						<li className="shrink-0" key={item.id}>
							<a className="page-jump-pill" href={`#${item.id}`}>
								{item.label}
							</a>
						</li>
					))}
				</ul>
			</div>
		</nav>
	)
}
