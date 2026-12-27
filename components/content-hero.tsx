import type { Route } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ChevronRight } from "@/components/icons"

import { CallButton } from "@/components/call-button"
import { EmailButton } from "@/components/email-button"
import { LeadActions } from "@/components/lead-actions"
import { LocalImage } from "@/components/local-image"
import { contactInfo } from "@/lib/contact"
import { lcpPreloads } from "@/lib/responsive-image"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

const heroInlineLinkClass =
	"text-on-dark underline decoration-white/35 underline-offset-4 hover:decoration-white"

/** Clickable phone and email inside a dark hero dek. */
export function HeroContactLead({
	children,
}: {
	children?: ReactNode
} = {}) {
	return (
		<>
			Call{" "}
			<a className={heroInlineLinkClass} href={siteConfig.phoneHref}>
				{siteConfig.phone}
			</a>{" "}
			or email{" "}
			<a className={heroInlineLinkClass} href={contactInfo.emailHref}>
				{siteConfig.email}
			</a>
			{children ??
				" during weekday hours. Family-owned plumbing and septic for Santa Cruz County. Quotes are free."}
		</>
	)
}

export function ContactHeroActions({
	size = "lg",
}: {
	size?: "lg" | "xl"
} = {}) {
	return (
		<>
			<CallButton
				className="w-full sm:w-auto"
				desktopLabel={`Call ${contactInfo.phoneDisplay}`}
				size={size}
			/>
			<EmailButton className="w-full sm:w-auto" size={size} variant="inverse" />
		</>
	)
}

/*
  next/image fill + unoptimized dropped fetchPriority on interior heroes, so
  the LCP photograph raced the header mark. A sized <img> keeps the same box
  (parent already has aspect-ratio) and the high-priority hint. Phone sources
  are 640 to 828px so a 370px box does not download a 1200px original.
*/
function ContentHeroImage({
	src,
	alt,
	priority = false,
}: {
	src: string
	alt: string
	priority?: boolean
}) {
	const preloads = lcpPreloads(src)

	return (
		<>
			{priority
				? preloads.map((preload) => (
						<link
							key={`${preload.href}:${preload.media ?? "all"}`}
							rel="preload"
							as="image"
							fetchPriority="high"
							href={preload.href}
							{...(preload.type ? { type: preload.type } : {})}
							{...(preload.media ? { media: preload.media } : {})}
						/>
					))
				: null}
			<LocalImage
				alt={alt}
				className="object-cover"
				decoding="async"
				fetchPriority={priority ? "high" : "low"}
				fill
				loading={priority ? "eager" : "lazy"}
				src={src}
			/>
		</>
	)
}

/* Tabular film-hero credentials. Confirmed facts only. */
const filmCredentials = [
	{ label: "License", value: `CSLB #${siteConfig.licenseNumber}` },
	{ label: "Classes", value: "C-36 & C-42" },
	{ label: "Hours", value: "Mon to Fri 9 to 5" },
] as const

export type HeroBreadcrumb = {
	label: string
	/** Omit on the current page crumb (rendered as plain text). */
	href?: Route
}

export type ContentHeroVariant =
	| "page"
	| "service"
	| "article"
	| "index"
	| "film"
	/** @deprecated Prefer `page`. Kept so older call sites keep compiling. */
	| "default"
	| "marketing"

export function heroCrumbsFromTrail(
	items: Array<{ name: string; path: string }>,
): HeroBreadcrumb[] {
	return items.map((item, index) =>
		index === items.length - 1
			? { label: item.name }
			: { href: item.path as Route, label: item.name },
	)
}

function buildBreadcrumbs({
	title,
	parent,
	breadcrumbs,
}: {
	title: string
	parent?: { href: Route; label: string }
	breadcrumbs?: HeroBreadcrumb[]
}): HeroBreadcrumb[] {
	if (breadcrumbs?.length) return breadcrumbs

	return [
		{ href: "/" as Route, label: "Home" },
		...(parent ? [{ href: parent.href, label: parent.label }] : []),
		{ label: title },
	]
}

function BreadcrumbTrail({
	items,
	tone = "dark",
}: {
	items: HeroBreadcrumb[]
	tone?: "dark" | "light"
}) {
	const light = tone === "light"
	const ancestors = items.slice(0, -1)
	const current = items[items.length - 1]

	return (
		<nav
			aria-label="Breadcrumb"
			className={cn(
				"hero-crumb mb-4 text-[0.8125rem] leading-snug sm:mb-6",
				light
					? "hero-crumb-light text-muted-foreground"
					: "text-on-dark-subtle",
			)}
		>
			<ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
				{ancestors.map((item, index) => (
					<li
						key={item.href ?? item.label}
						className="flex items-center gap-1.5"
					>
						{index > 0 ? (
							<ChevronRight
								aria-hidden="true"
								className="size-3.5 shrink-0 opacity-50"
							/>
						) : null}
						{item.href ? (
							<Link
								prefetch={false}
								className={cn(
									"inline-flex min-h-11 items-center transition-colors",
									light ? "hover:text-foreground" : "hover:text-on-dark",
								)}
								href={item.href}
							>
								{item.label}
							</Link>
						) : (
							<span>{item.label}</span>
						)}
					</li>
				))}
				{current ? (
					<li className="flex min-w-0 items-center gap-1.5">
						{ancestors.length > 0 ? (
							<ChevronRight
								aria-hidden="true"
								className="size-3.5 shrink-0 opacity-50"
							/>
						) : null}
						<span
							aria-current="page"
							className={cn(
								"min-w-0 text-pretty break-words",
								light ? "text-foreground/80" : "text-on-dark/85",
							)}
						>
							{current.label}
						</span>
					</li>
				) : null}
			</ol>
		</nav>
	)
}

function normalizeVariant(
	variant: ContentHeroVariant,
): "page" | "service" | "article" | "index" | "film" {
	if (variant === "default" || variant === "marketing") return "page"
	return variant
}

function FilmCredentialStrip() {
	return (
		<dl className="credential-strip">
			{filmCredentials.map((item) => (
				<div key={item.label}>
					<dt>{item.label}</dt>
					<dd>{item.value}</dd>
				</div>
			))}
		</dl>
	)
}

/**
 * Interior page heroes. The homepage cinematic hero is separate on purpose.
 *
 * - article: editorial / blog post intro (light, featured image, Call / Free Quote)
 * - service: Film Hero. Charcoal/espresso canvas, aspect-locked work photo,
 *   hairline breadcrumb, tabular credentials, Call / Email / Quote.
 * - film: Charcoal media header for Leaks & Logic episodes (16:9 player slot).
 * - index: Editorial Header. Quiet chrome for hubs and catalogs.
 * - page: Editorial Header. Store, evidence, and utility landings.
 */
export function ContentHero({
	title,
	description,
	eyebrow,
	image,
	imageAlt,
	parent,
	breadcrumbs,
	variant = "page",
	indexKind,
	meta,
	showActions,
	compact = false,
	actions,
	children,
}: {
	title: string
	description: ReactNode
	eyebrow?: string
	image?: string
	imageAlt?: string
	parent?: { href: Route; label: string }
	breadcrumbs?: HeroBreadcrumb[]
	variant?: ContentHeroVariant
	/** Nuance for catalog pages (tips read softer than services). */
	indexKind?: "tip" | "service"
	/** Optional meta row under the dek (dates, views). Used by article heroes. */
	meta?: ReactNode
	/** Override default CTA visibility for the variant. */
	showActions?: boolean
	/** Tighter first screen. Used on /contact so the quote form starts on the phone. */
	compact?: boolean
	/** Replace the default Quote + Call pair (contact uses Call + Email). */
	actions?: ReactNode
	/** Film variant: 16:9 player or other media under the dek. */
	children?: ReactNode
}) {
	const kind = normalizeVariant(variant)
	const trail = buildBreadcrumbs({ title, parent, breadcrumbs })
	const defaultActions = showActions ?? true
	const actionRow =
		actions ?? (defaultActions ? <LeadActions size="lg" /> : null)

	if (kind === "article") {
		return (
			<header className="hero-article border-border border-b">
				<div className="article-wide-shell pt-8 pb-8 sm:pt-14 sm:pb-12">
					<BreadcrumbTrail items={trail} tone="light" />
					<div className="section-head max-w-3xl">
						{eyebrow ? (
							<p className="text-primary text-xs font-medium">{eyebrow}</p>
						) : null}
						{/*
						  No entrance motion on title/lead: they are common LCP nodes.
						  motion-rise with fill-mode both delayed first paint by ~2s.
						*/}
						<h1 className="type-headline speakable-headline text-foreground">
							{title}
						</h1>
						<p className="type-lead speakable-summary text-muted-foreground">
							{description}
						</p>
					</div>
					{actionRow ? (
						<div className="mt-8 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:flex-row sm:items-center">
							{actions ?? (
								<LeadActions callVariantWhenQuotePrimary="outline" size="lg" />
							)}
						</div>
					) : null}
					{meta ? (
						<div className="text-muted-foreground mt-6">{meta}</div>
					) : null}

					{image ? (
						<figure className="hero-article-media mt-8 sm:mt-10">
							<div className="relative aspect-[16/10] overflow-hidden rounded-lg sm:aspect-[2/1] lg:aspect-[12/5]">
								{/*
								  On a 390px phone the figure starts around 590px, still in
								  the first screen, and Lighthouse treats it as LCP. Lazy
								  loading that photo adds ~2s of load delay.
								*/}
								<ContentHeroImage
									alt={imageAlt?.trim() || title}
									priority
									src={image}
								/>
							</div>
						</figure>
					) : null}
				</div>
			</header>
		)
	}

	if (kind === "film") {
		return (
			<header className="hero-film surface-hero overflow-hidden">
				<div className="container-shell pt-7 pb-8 sm:pt-10 lg:py-14">
					<BreadcrumbTrail items={trail} tone="dark" />
					<div className="section-head max-w-3xl">
						{eyebrow ? <p className="spec-label">{eyebrow}</p> : null}
						<h1 className="type-headline speakable-headline text-on-dark">
							{title}
						</h1>
						<p className="type-lead speakable-summary text-on-dark-muted">
							{description}
						</p>
					</div>
					{actionRow ? (
						<div className="mt-6 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:mt-8 sm:flex-row sm:items-center">
							{actions ?? <LeadActions size="lg" />}
						</div>
					) : null}
					{meta ? <div className="text-on-dark-muted mt-6">{meta}</div> : null}
					{children ? (
						<div className="film-player mt-8 sm:mt-10">{children}</div>
					) : image ? (
						<figure className="film-player relative mt-8 aspect-video sm:mt-10">
							<ContentHeroImage
								alt={imageAlt?.trim() || title}
								priority
								src={image}
							/>
						</figure>
					) : null}
				</div>
			</header>
		)
	}

	if (kind === "service") {
		return (
			<header className="hero-film surface-espresso overflow-hidden">
				<div className="container-shell grid grid-cols-1 items-center gap-6 pt-7 pb-8 sm:gap-8 sm:pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:py-14">
					<div className="min-w-0">
						<BreadcrumbTrail items={trail} tone="dark" />
						<div className="section-head">
							{eyebrow ? <p className="spec-label">{eyebrow}</p> : null}
							<h1 className="type-headline speakable-headline text-on-dark">
								{title}
							</h1>
							<p className="type-lead speakable-summary text-on-dark-muted">
								{description}
							</p>
						</div>
						{actionRow ? (
							<div className="mt-6 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:mt-8 sm:flex-row sm:items-center">
								{actions ?? (
									<>
										<LeadActions size="lg" />
										<EmailButton
											className="w-full sm:w-auto"
											size="lg"
											variant="inverse"
										/>
									</>
								)}
							</div>
						) : null}
						<FilmCredentialStrip />
					</div>

					{image ? (
						<div className="hero-film-media hero-service-media">
							{/*
							  Aspect is 2/1 on phones, 16/10 from sm, 4/3 from lg
							  (see .hero-film-media). Phone stays short so the
							  sticky call bar cannot clip this LCP photograph.
							*/}
							<ContentHeroImage
								alt={imageAlt?.trim() || title}
								priority
								src={image}
							/>
						</div>
					) : null}
				</div>
			</header>
		)
	}

	if (kind === "index") {
		const tip = indexKind === "tip"

		return (
			<header className="hero-editorial surface-hero relative overflow-hidden">
				<div className="container-shell relative pt-10 pb-10 sm:pt-14 lg:py-16">
					<BreadcrumbTrail items={trail} tone="dark" />
					<div className="section-head max-w-2xl">
						{eyebrow ? <p className="spec-label">{eyebrow}</p> : null}
						<h1 className="type-headline speakable-headline text-on-dark">
							{title}
						</h1>
						<p className="type-lead speakable-summary text-on-dark-muted max-w-xl">
							{description}
						</p>
					</div>
					<div className="mt-8 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:flex-row sm:items-center">
						<LeadActions size="lg" />
					</div>
					{tip ? null : (
						<p className="text-on-dark-muted mt-4 text-sm">
							<Link
								prefetch={false}
								className="text-on-dark inline-flex min-h-11 items-center underline decoration-current/40 underline-offset-4 hover:decoration-current"
								href={"/service-areas" as Route}
							>
								See if we serve your town
							</Link>
						</p>
					)}
				</div>
			</header>
		)
	}

	return (
		<header className="hero-editorial surface-hero relative overflow-hidden">
			<div
				className={cn(
					"container-shell relative",
					compact
						? "pt-7 pb-8 sm:pt-10 lg:py-12"
						: "pt-10 pb-10 sm:pt-14 lg:py-16",
				)}
			>
				<BreadcrumbTrail items={trail} tone="dark" />
				<div className="section-head max-w-2xl">
					{eyebrow ? <p className="spec-label">{eyebrow}</p> : null}
					<h1 className="type-headline speakable-headline text-on-dark">
						{title}
					</h1>
					<p className="type-lead speakable-summary text-on-dark-muted">
						{description}
					</p>
				</div>
				{actionRow ? (
					<div className="mt-6 flex min-w-0 flex-col flex-wrap items-stretch gap-3 sm:mt-8 sm:flex-row sm:items-center">
						{actions ?? <LeadActions size="lg" />}
					</div>
				) : null}
			</div>
		</header>
	)
}
