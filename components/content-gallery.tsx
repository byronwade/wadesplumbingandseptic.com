import { LocalImage } from "@/components/local-image"
import type { ContentImage } from "@/lib/content"

export function ContentGallery({
	images,
	variant = "grid",
}: {
	images: ContentImage[]
	/** `rail` matches the home project gallery band. */
	variant?: "grid" | "rail"
}) {
	if (variant === "rail") {
		return (
			<section className="surface-espresso section-y overflow-hidden">
				<div className="container-shell">
					<div className="section-head-row scene-reveal">
						<div className="section-head max-w-2xl">
							<p className="spec-label">Field work</p>
							<h2 className="type-title text-on-dark">
								Work from the Wade&apos;s crew
							</h2>
							<p className="type-lead text-on-dark-muted">
								Photos from jobs across Santa Cruz County: installs, repairs,
								controls, and field conditions that shape the recommendation.
							</p>
						</div>
					</div>

					<ul
						aria-label="Project photos"
						className="snap-rail mt-[var(--space-block)]"
						tabIndex={0}
					>
						{images.map((image) => (
							<li className="scene-reveal" key={image.src}>
								<figure className="card-cinematic">
									<div className="card-cinematic-media aspect-4/5">
										<LocalImage
											alt={
												image.alt?.trim() ||
												image.caption?.trim() ||
												"Wade's Plumbing & Septic project photo"
											}
											className="object-cover"
											fill
											preferNarrow
											src={image.src}
										/>
									</div>
									{image.caption ? (
										<figcaption className="card-cinematic-caption text-sm font-semibold">
											{image.caption}
										</figcaption>
									) : null}
								</figure>
							</li>
						))}
					</ul>
				</div>
			</section>
		)
	}

	return (
		<figure className="mb-[var(--space-block)] grid grid-cols-1 gap-[var(--space-grid)] sm:grid-cols-2">
			{images.map((image, index) => (
				<div
					className={
						index === 0 && images.length % 2 ? "sm:col-span-2" : undefined
					}
					key={image.src}
				>
					<div className="bg-muted relative aspect-4/3 overflow-hidden rounded-lg">
						<LocalImage
							alt={
								image.alt?.trim() ||
								image.caption?.trim() ||
								"Wade's Plumbing & Septic project photo"
							}
							className="object-cover"
							fill
							preferNarrow
							src={image.src}
						/>
					</div>
					{image.caption ? (
						<figcaption className="type-meta mt-2.5">
							{image.caption}
						</figcaption>
					) : null}
				</div>
			))}
		</figure>
	)
}
