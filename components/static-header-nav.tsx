import Link from "@/components/app-link"

import { midNavLinks } from "@/lib/navigation"

const linkClassName = "header-nav-link"

/**
 * Server-rendered desktop links that match the mega-menu trigger row. Shown
 * until the Radix menu hydrates on wide screens; hidden on phones where the
 * toolbar hamburger is the menu.
 */
export function StaticHeaderNav() {
	return (
		<nav
			aria-label="Primary navigation"
			className="static hidden max-w-none flex-1 items-center justify-center @min-[64rem]/header:flex"
		>
			<ul className="flex flex-1 list-none items-center justify-center gap-1">
				<li>
					<Link prefetch={false} className={linkClassName} href={"/"}>
						Home
					</Link>
				</li>
				<li>
					<Link prefetch={false} className={linkClassName} href={"/services"}>
						Services
					</Link>
				</li>
				{midNavLinks.map((item) => (
					<li key={item.href}>
						<Link prefetch={false} className={linkClassName} href={item.href}>
							{item.label}
						</Link>
					</li>
				))}
				<li>
					<Link prefetch={false} className={linkClassName} href={"/about-us"}>
						Company
					</Link>
				</li>
			</ul>
		</nav>
	)
}
