import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ContentHero } from "../../components/content-hero"
import { HomeHeroMedia } from "../../components/home-hero-media"
import { LocalImage } from "../../components/local-image"
import { trustedBrands } from "../../lib/home-content"
import {
	avifFor,
	lcpPreload,
	lcpPreloads,
	narrowFor,
} from "../../lib/responsive-image"
import nextConfig from "../../next.config"

const images = nextConfig.images

assert.ok(
	images && typeof images === "object",
	"Next image configuration is required",
)
assert.equal(
	images.unoptimized,
	true,
	"Vercel Services must serve local images directly until its Next image optimizer route is available",
)

/*
 * The homepage hero is the first-screen LCP image. It must load eagerly, and
 * the full-bleed still must be the twilight Byron working photograph, with
 * cinematic-graded 640 / 828 / 1200 / 1600 siblings so a 1440px stage is not
 * stretching the native 1200px file.
 */
const hero = renderToStaticMarkup(createElement(HomeHeroMedia))
const img = hero.match(/<img\b[^>]*>/)?.[0] ?? ""

assert.match(
	hero,
	/srcSet="[^"]*byron-working-1200\.webp 1200w/,
	`Hero needs the 1200px WebP: ${hero}`,
)
assert.match(
	hero,
	/srcSet="[^"]*byron-working-1200\.avif 1200w/,
	`Hero needs the 1200px AVIF: ${hero}`,
)
assert.match(
	hero,
	/srcSet="[^"]*byron-working-1600\.webp 1600w/,
	`Hero needs the 1600px WebP sibling: ${hero}`,
)
assert.match(
	hero,
	/srcSet="[^"]*byron-working-1600\.avif 1600w/,
	`Hero needs the 1600px AVIF sibling: ${hero}`,
)
assert.match(
	hero,
	/srcSet="[^"]*byron-working-640\.webp 640w/,
	`Hero needs the 640px WebP sibling: ${hero}`,
)
assert.match(
	hero,
	/srcSet="[^"]*byron-working-828\.webp 828w/,
	`Hero needs the 828px WebP sibling: ${hero}`,
)
assert.match(
	img,
	/src="[^"]*byron-working-1200\.webp"/,
	`Hero <img> fallback must be the 1200px photograph: ${img}`,
)
assert.match(img, /loading="eager"/, `Hero <img> must not lazy-load: ${img}`)
assert.match(
	img,
	/fetchPriority="high"/i,
	`Hero <img> must keep high priority: ${img}`,
)
assert.match(
	img,
	/decoding="async"/,
	`Hero <img> must decode off the main thread so LCP paint is not held on a 4x CPU: ${img}`,
)
assert.match(
	img,
	/sizes="100vw"/,
	`Hero sizes must be 100vw for the full-bleed stage: ${img}`,
)
assert.doesNotMatch(
	hero,
	/\b(1920|2560|3840)w\b/,
	`Hero srcset must not request a 2x retina monster: ${hero}`,
)
assert.match(
	hero,
	/rel="preload"[^>]*(imageSrcSet|imagesrcset)="[^"]*byron-working-1600\.avif 1600w/,
	`Homepage hero must preload the LCP AVIF srcset: ${hero}`,
)

const publicRoot = join(__dirname, "../../public")
function publicFile(src: string) {
	return join(publicRoot, src.replace(/^\//, ""))
}

assert.ok(
	existsSync(publicFile("/images/team/byron-working-1600.avif")),
	"missing homepage 1600px AVIF",
)
assert.ok(
	existsSync(publicFile("/images/team/byron-working-1600.webp")),
	"missing homepage 1600px WebP",
)
assert.ok(
	existsSync(publicFile("/images/team/byron-working-1200.avif")),
	"missing homepage 1200px AVIF",
)
assert.ok(
	existsSync(publicFile("/images/team/byron-working-1200.webp")),
	"missing homepage 1200px WebP",
)
assert.ok(
	existsSync(publicFile("/images/team/byron-working-828.avif")),
	"missing homepage 828px AVIF",
)
assert.ok(
	existsSync(publicFile("/images/team/byron-working-640.avif")),
	"missing homepage 640px AVIF",
)

const homePage = readFileSync(
	join(__dirname, "../../app/(home)/page.tsx"),
	"utf8",
)
assert.match(homePage, /hero-cinematic-media/)
assert.doesNotMatch(homePage, /hero-cinematic-frame/)
assert.doesNotMatch(homePage, /hero-desktop|hero-mobile/)
assert.doesNotMatch(
	readFileSync(join(__dirname, "../../components/home-hero-media.tsx"), "utf8"),
	/hero-desktop|hero-mobile/,
)

const homeCss = readFileSync(join(__dirname, "../../app/globals.css"), "utf8")
assert.match(
	homeCss,
	/\.hero-cinematic-media/,
	"Homepage hero must keep a full-bleed media plane",
)
assert.doesNotMatch(
	homeCss,
	/\.hero-cinematic-frame/,
	"Homepage hero must not keep the boxed cinema frame",
)

const septicHero = "/images/work/engineered-septic-hero.webp"
assert.equal(
	narrowFor(septicHero),
	"/images/work/engineered-septic-hero-mobile.webp",
	"Septic install LCP must use the landscape mobile file, not the 142KB portrait",
)
assert.equal(
	lcpPreload(septicHero).href,
	"/images/work/engineered-septic-hero-mobile.avif",
)
assert.equal(lcpPreload(septicHero).media, "(max-width: 827px)")
assert.ok(existsSync(publicFile(lcpPreload(septicHero).href)))
const septicPreloads = lcpPreloads(septicHero)
assert.equal(septicPreloads.length, 2)
assert.equal(septicPreloads[1]?.media, "(min-width: 828px)")
assert.ok(septicPreloads[1] && existsSync(publicFile(septicPreloads[1].href)))

const aptosHero = "/images/locations/river-and-redwoods.webp"
const aptosNarrow = narrowFor(aptosHero)
assert.ok(aptosNarrow, "Aptos town hero needs a phone-width file")
assert.ok(existsSync(publicFile(aptosNarrow)))
const aptosNarrowAvif = avifFor(aptosNarrow)
assert.ok(aptosNarrowAvif, "Aptos town hero needs a phone-width AVIF")
assert.ok(existsSync(publicFile(aptosNarrowAvif)))

const drainHero = "/images/services/drain-clearing.webp"
assert.equal(
	narrowFor(drainHero),
	"/images/services/drain-clearing-640.webp",
	"Drain-cleaning service LCP must use the 640px file, not the 828px sibling",
)
assert.equal(
	lcpPreload(drainHero).href,
	"/images/services/drain-clearing-640.avif",
)

for (const src of [septicHero, aptosHero, drainHero]) {
	const preload = lcpPreload(src)
	assert.ok(
		existsSync(publicFile(preload.href)),
		`missing LCP preload file ${preload.href} for ${src}`,
	)
}

const drainfieldPost = "/images/work/engineered-septic-hero.webp"
const drainfieldNarrow = narrowFor(drainfieldPost)
assert.ok(
	drainfieldNarrow,
	"Drain-field blog hero needs a phone-width file so phones skip the original",
)
assert.ok(existsSync(publicFile(drainfieldNarrow)))
const drainfieldNarrowAvif = avifFor(drainfieldNarrow)
assert.ok(
	drainfieldNarrowAvif,
	"Drain-field blog hero needs a phone-width AVIF",
)
assert.ok(existsSync(publicFile(drainfieldNarrowAvif)))
assert.equal(lcpPreload(drainfieldPost).href, drainfieldNarrowAvif)

const local = renderToStaticMarkup(
	createElement(LocalImage, {
		alt: "Drain cleaning",
		src: drainHero,
		preferNarrow: true,
		width: 640,
		height: 400,
	}),
)
assert.match(
	local,
	/srcSet="[^"]*drain-clearing-640\.avif/,
	`LocalImage must offer the 640px AVIF: ${local}`,
)
assert.match(
	local,
	/src="[^"]*drain-clearing-640\.webp/,
	`LocalImage fallback must be the phone-width WebP: ${local}`,
)
assert.match(local, /loading="lazy"/)

const articleHero = renderToStaticMarkup(
	createElement(ContentHero, {
		description: "County reserve rules for a second drainfield.",
		image: "/images/work/engineered-septic-hero.webp",
		imageAlt: "Engineered septic installation on a Santa Cruz County hillside",
		title: "Septic expansion areas",
		variant: "article",
	}),
)
const articleImg = articleHero.match(/<img\b[^>]*>/)?.[0] ?? ""
assert.match(
	articleImg,
	/loading="eager"/,
	`Guide hero is in the first screen on phones and must not lazy-load: ${articleImg}`,
)
assert.match(
	articleImg,
	/fetchPriority="high"/i,
	`Guide hero must keep high priority: ${articleImg}`,
)
assert.match(
	articleHero,
	/rel="preload"[^>]*as="image"/,
	`Guide hero must preload the LCP photograph: ${articleHero}`,
)

const headerSource = readFileSync(
	join(__dirname, "../../components/site-header.tsx"),
	"utf8",
)
assert.doesNotMatch(
	headerSource,
	/from ["']next\/image["']/,
	"Header mark must stay a native img so next/image is not in the first-load JS",
)
assert.match(headerSource, /BrandLockup|BrandMark/)

const foldSource = readFileSync(
	join(__dirname, "../../components/home-below-fold.tsx"),
	"utf8",
)
assert.match(foldSource, /width=\{brand\.width\}/)
assert.match(foldSource, /height=\{brand\.height\}/)
for (const brand of trustedBrands) {
	assert.ok(brand.width > 0 && brand.height > 0, brand.src)
	assert.ok(existsSync(publicFile(brand.src)), `missing ${brand.src}`)
}

console.log(
	"Image delivery policy passes: local images bypass /_next/image; homepage and guide heroes load eagerly with async decode, full-bleed 1600px srcset, and an LCP preload.",
)
