import Link from "@/components/app-link"

import { contactInfo } from "@/lib/contact"
import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicChannel,
} from "@/lib/leaks-and-logic"
import {
	compactFactRows,
	factLinks,
	freeQuoteHref,
	publicFactRows,
} from "@/lib/public-facts"
import { siteConfig } from "@/lib/site"

const linkClass =
	"text-foreground underline decoration-current/25 underline-offset-4 hover:decoration-current"
/** Phone and quote links in the glance strip match the 44px Quick-answer target. */
const tapLinkClass =
	"text-foreground inline-flex min-h-11 items-center underline decoration-current/25 underline-offset-4 hover:decoration-current"

function FactRows({ rows }: { rows: Array<{ term: string; detail: string }> }) {
	return (
		<dl className="fact-sheet mt-6">
			{rows.map((row) => (
				<div key={row.term}>
					<dt>{row.term}</dt>
					<dd>
						{row.term === "Leaks & Logic" ? (
							<>
								Plumber Byron Wade&apos;s YouTube plumbing education channel:{" "}
								<a
									className={linkClass}
									href={leaksAndLogicChannel.url}
									rel="noopener noreferrer"
									target="_blank"
								>
									Leaks &amp; Logic on YouTube
								</a>
								. Written guides:{" "}
								<Link
									className={linkClass}
									href={LEAKS_AND_LOGIC_PATH}
									prefetch={false}
								>
									Leaks &amp; Logic
								</Link>
								.
							</>
						) : (
							row.detail
						)}
					</dd>
				</div>
			))}
		</dl>
	)
}

/** Glance strip on service pages: license, area, hours, pricing, how to book. */
export function CompactBusinessFacts({
	quoteEmailReady = true,
}: {
	quoteEmailReady?: boolean
}) {
	const rows = compactFactRows(quoteEmailReady)
	const booking = rows.find((row) => row.term === "How to book")
	const rest = rows.filter((row) => row.term !== "How to book")

	return (
		<div className="container-shell speakable-summary py-6">
			<h2 className="spec-label" id="service-facts-heading">
				At a glance
			</h2>
			<dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
				{rest.map((row) => (
					<div key={row.term}>
						<dt className="text-muted-foreground text-xs font-semibold">
							{row.term}
						</dt>
						<dd className="mt-1 text-sm font-semibold">{row.detail}</dd>
					</div>
				))}
				{booking ? (
					<div>
						<dt className="text-muted-foreground text-xs font-semibold">
							{booking.term}
						</dt>
						<dd className="mt-1 text-sm font-semibold">
							Call{" "}
							<a className={tapLinkClass} href={siteConfig.phoneHref}>
								{siteConfig.phone}
							</a>{" "}
							or{" "}
							<Link
								className={tapLinkClass}
								href={freeQuoteHref}
								prefetch={false}
							>
								request a free quote
							</Link>
							{quoteEmailReady ? (
								"."
							) : (
								<>
									{" "}
									or email{" "}
									<a className={tapLinkClass} href={contactInfo.emailHref}>
										{siteConfig.email}
									</a>
									.
								</>
							)}
						</dd>
					</div>
				) : null}
			</dl>
		</div>
	)
}

/**
 * Server-rendered facts on About Us. Plain HTML so crawlers and assistants
 * can read hours, towns, septic installation, and free quotes without JS.
 */
export function CompanyFacts({
	currentPath,
	quoteEmailReady = true,
}: {
	currentPath?: string
	quoteEmailReady?: boolean
} = {}) {
	const links = factLinks.filter((item) => item.href !== currentPath)

	return (
		<section
			aria-labelledby="company-facts-heading"
			className="surface-paper speakable-summary border-border border-b"
		>
			<div className="container-shell py-8 sm:py-10">
				<h2 className="spec-label" id="company-facts-heading">
					Company facts
				</h2>
				<p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-relaxed">
					Plain facts about {siteConfig.name}. Quotes are free. Pricing is
					flat-rate and quoted on site before work begins.
				</p>
				<FactRows rows={publicFactRows(quoteEmailReady)} />
				<ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
					{links.map((item) => (
						<li key={item.href}>
							<Link
								className={`${linkClass} inline-flex min-h-11 items-center`}
								href={item.href}
								prefetch={false}
							>
								{item.title}
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}
