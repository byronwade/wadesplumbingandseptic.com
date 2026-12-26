import type { Route } from "next"
import Link from "next/link"

import { ArrowRight } from "@/components/icons"
import { FreeQuoteButton } from "@/components/free-quote-button"
import {
	problemBestFitPath,
	type FinderProblem,
	type FinderTown,
} from "@/lib/problem-finder"

/**
 * Homepage symptom list. Each row is a real service-page link so crawlers and
 * phones with JS off still reach the job. Quote stays the one primary action
 * in this scene. Town lookup is the service-areas map, not a client select.
 */
export function ProblemFinder({
	problems,
	towns,
}: {
	problems: FinderProblem[]
	towns: FinderTown[]
	/** @deprecated Ignored. Town lookup lives on /service-areas. */
	spokes?: string[]
	/** @deprecated Ignored. Quote CTAs stay visible even when the form is hidden. */
	quoteEmailReady?: boolean
}) {
	return (
		<section
			aria-labelledby="problem-finder-title"
			className="section-y surface-sand"
		>
			<div className="container-shell">
				<div className="section-head max-w-2xl">
					<h2 className="type-title" id="problem-finder-title">
						What&apos;s going on?
					</h2>
					<p className="type-lead">
						Tap what you are seeing to open the service page that covers it.
					</p>
				</div>

				<div className="mt-[var(--space-block)] grid grid-cols-1 gap-[var(--space-block)] lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:gap-16">
					<ul className="problem-index" role="list">
						{problems.map((item) => {
							const best = item.services[0]
							return (
								<li key={item.id}>
									<Link
										prefetch={false}
										className="problem-link"
										href={problemBestFitPath(item) as Route}
									>
										<span className="min-w-0">
											<span className="block">{item.label}</span>
											<span className="text-muted-foreground mt-0.5 block text-xs font-medium">
												{best.label}
											</span>
										</span>
										<ArrowRight
											aria-hidden="true"
											className="text-muted-foreground ml-auto size-4 shrink-0"
										/>
									</Link>
								</li>
							)
						})}
					</ul>

					<aside className="problem-note">
						<p className="text-muted-foreground text-sm">
							Each symptom opens the service page for that job. Quotes are free.
							Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM.
						</p>
						<p className="mt-4 text-sm">
							<Link
								prefetch={false}
								className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
								href={"/service-areas" as Route}
							>
								See if we serve your town
							</Link>
						</p>
						<p className="text-muted-foreground mt-1 text-sm">
							All {towns.length} towns are listed with the map below.
						</p>
						<FreeQuoteButton className="mt-6 w-full" size="lg" />
					</aside>
				</div>
			</div>
		</section>
	)
}
