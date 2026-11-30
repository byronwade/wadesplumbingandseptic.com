import { CallButton } from "@/components/call-button"
import { FreeQuoteButton } from "@/components/free-quote-button"
import { OfficeHoursStatus } from "@/components/office-status"
import { contactInfo } from "@/lib/contact"

/**
 * Sticky in document flow so its full height also clears the footer.
 *
 * Height must stay in sync with `--call-bar-h` in globals.css. First-screen
 * heroes subtract that token so tiles, photos, and form fields sit above this
 * bar instead of under it.
 *
 * The `@max-[20rem]` rules only apply when the bar is narrow for its text size
 * (enlarged text on a phone). Hours then stay readable to screen readers here
 * and visible in the footer.
 */
export function MobileCallBar() {
	return (
		<nav
			aria-label="Call or request a free quote"
			className="mobile-call-bar bg-card border-border @container sticky bottom-0 z-40 border-t pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden print:hidden"
		>
			<div className="container-shell flex flex-col gap-1.5">
				<div className="grid grid-cols-2 gap-2">
					<CallButton
						className="w-full @max-[20rem]:px-2"
						desktopLabel={`Call ${contactInfo.phoneDisplay}`}
						size="lg"
					/>
					<FreeQuoteButton
						className="w-full @max-[20rem]:px-2"
						size="lg"
						variant="outline"
					/>
				</div>
				<p className="text-muted-foreground text-center text-xs leading-4 @max-[20rem]:sr-only">
					<OfficeHoursStatus className="justify-center" />
				</p>
			</div>
		</nav>
	)
}
