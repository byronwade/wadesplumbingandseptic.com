import type { Route } from "next"
import Link from "next/link"

import { ArrowRight } from "@/components/icons"
import { LeadActions } from "@/components/lead-actions"
import {
	problemBestFitPath,
	type FinderProblem,
	type FinderTown,
} from "@/lib/problem-finder"

/**
 * Homepage symptom list. Each row is a real service-page link so crawlers and
 * phones with JS off still reach the job. Call and Get a Free Quote stay in
 * the first screen of this block. Town lookup is the service-areas map, not a
 * client select that blocked the href.
 */
export function ProblemFinder({
	problems,
	towns,
}: {
	problems: FinderProblem[]
	towns: FinderTown[]
	spokes: string[]
	/** @deprecated Ignored. Quote CTAs stay visible even when the form is hidden. */
	quoteEmailReady?: boolean
}) {
	return (
		<section
			aria-labelledby="problem-finder-title"
			className="section-y border-border surface-sunken border-b"
		>
			<div className="container-shell">
				<div className="section-head mx-auto max-w-2xl text-center">
					<p className="spec-label spec-label-center">Quick help</p>
					<h2 className="type-title" id="problem-finder-title">
						What&apos;s going on?
					</h2>
					<p className="type-lead">
						Tap what you are seeing to open the service page that covers it.
					</p>
				</div>

				<div className="mt-[var(--space-block)] grid grid-cols-1 gap-[var(--space-grid)] lg:grid-cols-[3fr_2fr]">
					<ul
						className="grid grid-cols-1 gap-[min(0.5rem,8px)] sm:grid-cols-2"
						role="list"
					>
						{problems.map((item) => {
							const best = item.services[0]
							return (
								<li key={item.id}>
									<Link
										prefetch={false}
										className="surface-panel hover:border-border-strong focus-visible:ring-ring flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold [overflow-wrap:anywhere] transition-colors focus-visible:ring-2 focus-visible:outline-none"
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

					<div className="surface-panel panel-inset flex flex-col gap-[min(1rem,16px)] rounded-lg">
						<p className="text-muted-foreground text-sm">
							Each symptom opens the service page for that job. Quotes are free.
							Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM.
						</p>
						<p className="text-sm">
							<Link
								prefetch={false}
								className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
								href={"/service-areas" as Route}
							>
								See if we serve your town
							</Link>
							<span className="text-muted-foreground">
								{" "}
								({towns.length} towns on the map).
							</span>
						</p>
						<div className="mt-auto flex min-w-0 flex-wrap gap-[min(0.5rem,8px)]">
							<LeadActions
								actionClassName="w-full sm:w-auto sm:grow"
								callVariantWhenQuotePrimary="outline"
								size="lg"
							/>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
