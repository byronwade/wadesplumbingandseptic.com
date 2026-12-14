import { CallButton, CallIconButton } from "@/components/call-button"
import { Search } from "@/components/chrome-icons"
import { FreeQuoteButton } from "@/components/free-quote-button"
import { SiteHeaderMobileNav } from "@/components/site-header-mobile-nav"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import { cn } from "@/lib/utils"

const searchButtonClass =
	"hover:text-primary-bright focus-visible:ring-offset-ink text-on-dark hover:bg-transparent"

function HeaderSearchButton({ className }: { className?: string }) {
	return (
		<button
			type="button"
			data-open-search
			className={cn(
				buttonVariants({ variant: "ghost", size: "icon" }),
				searchButtonClass,
				className,
			)}
			aria-label="Search services, tips, and pages"
		>
			<Search aria-hidden="true" className="size-5" />
		</button>
	)
}

/**
 * Search, call, and the mobile drawer. Call and quote links stay server HTML.
 * Search opens through a delegated click in AppCommandShell. The hamburger is
 * a native details menu so phones do not hydrate a dialog island.
 */
export function HeaderToolbar() {
	return (
		<>
			<div className="hidden shrink-0 items-center gap-2 @min-[40rem]/header:flex">
				<HeaderSearchButton />
				<FreeQuoteButton
					className="hidden @min-[64rem]/header:inline-flex"
					size="lg"
					variant="inverse"
					wrap={false}
				/>
				<CallButton
					className="gap-2"
					desktopLabel={contactInfo.phoneDisplay}
					prefer="dial"
					size="lg"
					wrap={false}
				/>
			</div>

			{/* Icon targets are sized in px: icons are not text, so enlarged text
			    should not double them and push the menu button off screen. */}
			<div className="flex shrink-0 items-center @min-[64rem]/header:hidden">
				<HeaderSearchButton className="size-[44px] @min-[40rem]/header:hidden [&_svg]:size-[16px]" />
				<CallIconButton className="hover:text-primary-bright focus-visible:ring-offset-ink text-on-dark size-[44px] rounded-md hover:bg-transparent @min-[40rem]/header:hidden [&_svg]:size-[20px]" />
				<SiteHeaderMobileNav />
			</div>
		</>
	)
}
