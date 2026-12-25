import { BrandMark } from "@/components/brand-mark"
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
 * Below 360px the buttons stack so 831.225.4344 stays on one line. From 360px
 * up they sit side by side, both one line, matched height. Hours stay
 * readable to screen readers here (visible in the footer).
 */
export function MobileCallBar() {
	return (
		<nav
			aria-label="Call or request a free quote"
			className="mobile-call-bar bg-ink text-on-dark @container sticky bottom-0 z-40 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[var(--hairline-top)] lg:hidden print:hidden"
		>
			<div className="container-shell flex flex-col gap-1.5">
				<div className="grid min-w-0 grid-cols-1 gap-2 min-[22.5rem]:grid-cols-2">
					<CallButton
						className="w-full px-3 text-[13px] leading-none whitespace-nowrap"
						desktopLabel={`Call ${contactInfo.phoneDisplay}`}
						size="lg"
					/>
					<FreeQuoteButton
						className="w-full px-3 text-[13px] leading-none whitespace-nowrap"
						size="lg"
						variant="inverse"
					/>
				</div>
				<p className="text-on-dark-subtle min-h-[2lh] text-center text-xs leading-4 max-[22.5rem]:sr-only max-[22.5rem]:min-h-0">
					<span className="inline-flex items-center justify-center gap-2">
						<BrandMark className="size-5 shrink-0" loading="lazy" size={20} />
						<OfficeHoursStatus className="justify-center" />
					</span>
				</p>
			</div>
		</nav>
	)
}
