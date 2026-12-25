import type { Route } from "next"
import Link from "next/link"

import { featuredTownLinks } from "@/lib/town-page-links"

export function ServiceTownLinks() {
	const towns = featuredTownLinks()

	return (
		<section className="container-shell section-y" id="towns-we-serve">
			<div className="scene-reveal mx-auto max-w-3xl">
				<p className="spec-label">Service area</p>
				<h2 className="type-title mt-3">Towns we serve</h2>
				<p className="type-lead mt-4">
					This service is available in Santa Cruz County and selected Santa
					Clara County foothill communities. Confirm your address when you
					request a free quote.
				</p>
				<ul className="town-grid mt-6">
					{towns.map((town) => (
						<li key={town.slug}>
							<Link
								className="town-link"
								href={town.href as Route}
								prefetch={false}
							>
								{town.name} plumbing and septic
							</Link>
						</li>
					))}
					<li>
						<Link
							className="town-link"
							href={"/service-areas" as Route}
							prefetch={false}
						>
							All service areas
						</Link>
					</li>
				</ul>
			</div>
		</section>
	)
}
