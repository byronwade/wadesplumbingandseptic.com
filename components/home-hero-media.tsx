const HERO_SRC = "/images/team/byron-working-1200.webp"
const HERO_1600 = "/images/team/byron-working-1600.webp"
const HERO_1600_AVIF = "/images/team/byron-working-1600.avif"
const HERO_1200_AVIF = "/images/team/byron-working-1200.avif"
const HERO_828 = "/images/team/byron-working-828.webp"
const HERO_828_AVIF = "/images/team/byron-working-828.avif"
const HERO_640 = "/images/team/byron-working-640.webp"
const HERO_640_AVIF = "/images/team/byron-working-640.avif"

/*
 * Full-bleed homepage photograph. Local files skip `/_next/image` (that route
 * 404s here, and next/image still ships client JS), so this is a plain
 * <picture> rather than next/image. quality={90} is a no-op without the
 * optimizer, and 90 is not in next.config images.qualities.
 *
 * Cinematic-graded 640 / 828 / 1200 / 1600 siblings from the native 1200px
 * twilight redwood photograph. 1600w covers a 1440px stage without requesting
 * a 2x retina monster. sizes is 100vw because the still spans the hero.
 */
const HERO_SIZES = "100vw"
const AVIF_SRCSET = `${HERO_640_AVIF} 640w, ${HERO_828_AVIF} 828w, ${HERO_1200_AVIF} 1200w, ${HERO_1600_AVIF} 1600w`
const WEBP_SRCSET = `${HERO_640} 640w, ${HERO_828} 828w, ${HERO_SRC} 1200w, ${HERO_1600} 1600w`

const HERO_ALT =
	"Byron Wade installing rough-in plumbing on a Santa Cruz County foundation at twilight"

export function HomeHeroMedia() {
	return (
		<>
			{/*
			  Discover the LCP file from <head> instead of after the HTML parse.
			  imageSrcSet + imageSizes pick the same candidate the <picture> will.
			*/}
			<link
				rel="preload"
				as="image"
				type="image/avif"
				fetchPriority="high"
				imageSrcSet={AVIF_SRCSET}
				imageSizes={HERO_SIZES}
			/>
			<picture>
				<source srcSet={AVIF_SRCSET} sizes={HERO_SIZES} type="image/avif" />
				<source srcSet={WEBP_SRCSET} sizes={HERO_SIZES} type="image/webp" />
				<img
					alt={HERO_ALT}
					className="absolute inset-0 size-full object-cover"
					/*
					  Async decode: with gtag off the critical path, sync AVIF decode on a
					  4x-throttled CPU was ~300ms of extra LCP render delay. The preload
					  still starts the fetch from <head>.
					*/
					decoding="async"
					fetchPriority="high"
					height={900}
					loading="eager"
					sizes={HERO_SIZES}
					src={HERO_SRC}
					width={1200}
				/>
			</picture>
		</>
	)
}
