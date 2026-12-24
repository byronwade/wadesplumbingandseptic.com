const MOBILE_HERO = "/images/work/hero-mobile.webp"
const MOBILE_HERO_AVIF = "/images/work/hero-mobile.avif"
const DESKTOP_HERO = "/images/work/hero-desktop.webp"
const DESKTOP_HERO_AVIF = "/images/work/hero-desktop.avif"

/*
 * Art direction for the cinematic frame. The viewport is landscape on desktop
 * and portrait on a phone, so the two orientations get different photographs
 * rather than one image cropped badly at both ends.
 *
 * One alt for both sources, since <picture> has a single <img>: it has to be
 * true of whichever photograph is served.
 *
 * Local files skip `/_next/image`, so this is a plain <picture> rather than
 * next/image getImageProps. The <img> is the homepage LCP, so it loads eagerly;
 * <picture> still fetches only the one matching source. AVIF is listed first so
 * supporting browsers skip the heavier WebP.
 */
const HERO_ALT =
	"Recent Wade's Plumbing & Septic work on a Santa Cruz County property"

export function HomeHeroMedia() {
	return (
		<>
			{/*
			  Discover the LCP file from <head> instead of after the 44KB HTML
			  parse. Media keeps desktop from downloading the portrait. href
			  must match the <source> the browser will pick, including type.
			*/}
			<link
				rel="preload"
				as="image"
				type="image/avif"
				fetchPriority="high"
				href={MOBILE_HERO_AVIF}
				media="(max-width: 639px)"
			/>
			<link
				rel="preload"
				as="image"
				type="image/avif"
				fetchPriority="high"
				href={DESKTOP_HERO_AVIF}
				media="(min-width: 640px)"
			/>
			<picture>
				<source
					media="(min-width: 640px)"
					srcSet={DESKTOP_HERO_AVIF}
					type="image/avif"
				/>
				<source
					media="(min-width: 640px)"
					srcSet={DESKTOP_HERO}
					type="image/webp"
				/>
				<source srcSet={MOBILE_HERO_AVIF} type="image/avif" />
				<img
					alt={HERO_ALT}
					className="absolute inset-0 size-full object-cover object-[50%_42%]"
					/*
					  Async decode: with gtag off the critical path, sync AVIF decode on a
					  4x-throttled CPU was ~300ms of extra LCP render delay. The preload
					  still starts the fetch from <head>.
					*/
					decoding="async"
					fetchPriority="high"
					height={1104}
					loading="eager"
					src={MOBILE_HERO}
					width={828}
				/>
			</picture>
		</>
	)
}
