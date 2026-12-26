import { LocalImage } from "@/components/local-image"
import type { ContentImage } from "@/lib/content"
import {
	isDetailOnlyPhoto,
	nativePhotoSize,
	resolveVerifiedPhoto,
} from "@/lib/verified-photos"

function GalleryPhoto({
	image,
	ratioClass,
}: {
	image: ContentImage
	ratioClass: string
}) {
	const src = resolveVerifiedPhoto(image.src, { role: "detail" })
	const size = nativePhotoSize(src)
	const alt =
		image.alt?.trim() ||
		image.caption?.trim() ||
		"Wade's Plumbing & Septic project photo"
	const contain = isDetailOnlyPhoto(src)

	if (contain && size) {
		return (
			<div
				className="bg-muted flex items-center justify-center overflow-hidden rounded-lg"
				style={{ maxWidth: size.width, maxHeight: size.height }}
			>
				<LocalImage
					alt={alt}
					className="h-auto w-full object-contain"
					height={size.height}
					preferNarrow
					src={src}
					width={size.width}
				/>
			</div>
		)
	}

	return (
		<div
			className={`bg-muted relative overflow-hidden rounded-lg ${ratioClass}`}
		>
			<LocalImage
				alt={alt}
				className="object-cover"
				fill
				preferNarrow
				src={src}
			/>
		</div>
	)
}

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
									<GalleryPhoto
										image={image}
										ratioClass="card-cinematic-media aspect-4/5"
									/>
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
					<GalleryPhoto image={image} ratioClass="aspect-4/3" />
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
