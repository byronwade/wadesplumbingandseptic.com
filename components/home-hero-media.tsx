const HERO_SRC = "/images/team/byron-working.webp"
const HERO_AVIF = "/images/team/byron-working.avif"
const HERO_828 = "/images/team/byron-working-828.webp"
const HERO_828_AVIF = "/images/team/byron-working-828.avif"
const HERO_640 = "/images/team/byron-working-640.webp"
const HERO_640_AVIF = "/images/team/byron-working-640.avif"

/*
 * Framed homepage photograph. Local files skip `/_next/image` (that route 404s
 * here, and next/image still ships client JS), so this is a plain <picture>
 * rather than next/image. quality={90} is a no-op without the optimizer, and 90
 * is not in next.config images.qualities. Serve the already-encoded 1200px
 * original plus 640/828 siblings, and cap sizes so the frame never requests a
 * file wider than the native 1200px photograph.
 *
 * Displayed width of the cinema frame: about half the 76rem shell from lg up.
 * Below lg the layout is still one column, so the card is nearly the container
 * (92vw, capped at the 76rem shell). Srcset still stops at the 1200w original.
 */
const HERO_SIZES = "(min-width: 64rem) min(38rem, 46vw), min(76rem, 92vw)"
const AVIF_SRCSET = `${HERO_640_AVIF} 640w, ${HERO_828_AVIF} 828w, ${HERO_AVIF} 1200w`
const WEBP_SRCSET = `${HERO_640} 640w, ${HERO_828} 828w, ${HERO_SRC} 1200w`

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
					className="absolute inset-0 size-full object-cover object-[center_55%]"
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
