"use client"

import type { Route } from "next"
import Link from "next/link"
import {
	ArrowRight,
	BadgeCheck,
	Briefcase,
	Building2,
	CircleHelp,
	Droplets,
	Phone,
	ShieldCheck,
	Siren,
	Star,
	Users,
	Wallet,
	Wrench,
	type IconComponent,
} from "@/components/icons"

import { CallButton } from "@/components/call-button"
import { LocalImage } from "@/components/local-image"
import { buttonVariants } from "@/components/ui/button-variants"
import { contactInfo } from "@/lib/contact"
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import {
	companyNavLinks,
	midNavLinks,
	serviceMegaHighlights,
	serviceNavLinks,
	type MegaNavItem,
} from "@/lib/navigation"
import {
	callForFreeQuoteLabel,
	freeQuoteCtaLabel,
	freeQuoteHref,
} from "@/lib/public-facts"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

const megaIcons: Record<MegaNavItem["icon"], IconComponent> = {
	wrench: Wrench,
	droplets: Droplets,
	building: Building2,
	siren: Siren,
	users: Users,
	star: Star,
	briefcase: Briefcase,
	phone: Phone,
	badge: BadgeCheck,
	wallet: Wallet,
	shield: ShieldCheck,
	help: CircleHelp,
}

const triggerClassName =
	"hover:text-primary-bright focus:text-primary-bright data-[active]:text-primary-bright data-[state=open]:text-primary-bright bg-transparent text-on-dark hover:bg-transparent focus:bg-transparent data-[active]:bg-transparent data-[state=open]:bg-transparent @max-[80rem]/header:px-2.5"

function MegaLink({ href, label, description, icon }: MegaNavItem) {
	const Icon = megaIcons[icon]

	return (
		<li>
			<NavigationMenuLink asChild>
				<Link
					prefetch={false}
					className="focus-visible:ring-ring group relative flex items-start gap-3.5 rounded-lg p-3 transition-colors outline-none hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ring-offset)]"
					href={href as Route}
				>
					<span className="surface-raised text-primary-bright grid size-9 shrink-0 place-items-center rounded-md transition-colors group-hover:bg-[color-mix(in_srgb,var(--primary)_30%,var(--dark-3))]">
						<Icon className="size-[1.125rem]" aria-hidden="true" />
					</span>
					<span className="min-w-0">
						<span className="group-hover:text-primary-bright text-on-dark block text-sm font-semibold tracking-[-0.01em] transition-colors">
							{label}
						</span>
						{description ? (
							<span className="text-on-dark-subtle mt-1 block text-[0.8125rem] leading-snug">
								{description}
							</span>
						) : null}
					</span>
				</Link>
			</NavigationMenuLink>
		</li>
	)
}

/* Shared footer bar. Credentials on the left, the two actions on the right, so
   both menus resolve the same way instead of each inventing its own CTA block. */
function MegaFooter({
	action,
	actionLabel,
	showAction = true,
}: {
	action: Route
	actionLabel: string
	showAction?: boolean
}) {
	return (
		<div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
			<p className="text-on-dark-subtle flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
				<span className="inline-flex items-center gap-2">
					<BadgeCheck
						aria-hidden="true"
						className="text-primary-bright size-4"
					/>
					{siteConfig.licenses}
				</span>
				<span>{siteConfig.hours}</span>
			</p>
			<div className="flex shrink-0 items-center gap-2">
				<CallButton
					desktopLabel={contactInfo.phoneDisplay}
					prefer="dial"
					size="sm"
					wrap={false}
				/>
				{showAction ? (
					<NavigationMenuLink asChild>
						<Link
							prefetch={false}
							className={buttonVariants({ variant: "inverse", size: "sm" })}
							href={action}
						>
							{actionLabel}
							<ArrowRight aria-hidden="true" />
						</Link>
					</NavigationMenuLink>
				) : (
					<p className="text-on-dark-subtle text-xs">{callForFreeQuoteLabel}</p>
				)}
			</div>
		</div>
	)
}

/*
 * Two columns instead of three, and no marketing tile. The old middle column of
 * links was squeezed between a big pitch block and a highlights rail, which left
 * every column too narrow to read. Categories now get the room, highlights sit
 * in their own sunken well, and the CTAs move to a shared footer bar.
 */
function ServicesMegaMenu() {
	return (
		<div className="container-shell py-7 lg:py-8">
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10">
				<div>
					<p className="spec-label mb-3">Service categories</p>
					<ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
						{serviceNavLinks.map((item) => (
							<MegaLink key={item.href} {...item} />
						))}
					</ul>
				</div>

				<div className="rounded-lg bg-black/20 p-3 lg:p-4">
					<p className="spec-label mb-3 px-1">Popular right now</p>
					<ul className="space-y-0.5">
						{serviceMegaHighlights.map((item) => (
							<li key={item.href}>
								<NavigationMenuLink asChild>
									<Link
										prefetch={false}
										className="focus-visible:ring-ring group block rounded-md p-2.5 transition-colors outline-none hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ring-offset)]"
										href={item.href as Route}
									>
										<span className="group-hover:text-primary-bright text-on-dark flex items-center justify-between gap-3 text-sm font-semibold tracking-[-0.01em] transition-colors">
											{item.label}
											<ArrowRight
												aria-hidden="true"
												className="text-primary-bright size-4 shrink-0 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100"
											/>
										</span>
										<span className="text-on-dark-subtle mt-1 block text-[0.8125rem] leading-snug">
											{item.description}
										</span>
									</Link>
								</NavigationMenuLink>
							</li>
						))}
					</ul>
				</div>
			</div>

			<MegaFooter action={"/services" as Route} actionLabel="All services" />
		</div>
	)
}

function CompanyMegaMenu({ quoteEmailReady }: { quoteEmailReady: boolean }) {
	return (
		<div className="container-shell py-7 lg:py-8">
			<div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-10">
				<div>
					<p className="spec-label mb-3">Company</p>
					<ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
						{companyNavLinks.map((item) => (
							<MegaLink key={item.href} {...item} />
						))}
					</ul>
				</div>

				{/* Place image. items-stretch plus h-full so it fills the link column
				    instead of leaving a band of empty tile under its caption. */}
				<NavigationMenuLink asChild>
					<Link
						prefetch={false}
						className="focus-visible:ring-ring group surface-raised relative block overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ring-offset)]"
						href={"/service-areas" as Route}
					>
						<div className="relative aspect-16/10 lg:aspect-auto lg:h-full lg:min-h-56">
							<LocalImage
								alt="Coastal redwoods in Wade's Santa Cruz County service area"
								className="object-cover"
								fill
								preferNarrow
								src="/images/locations/santa-cruz-redwoods.webp"
							/>
							<div className="bg-dark-3/70 absolute inset-0" />
							<div className="absolute inset-x-0 bottom-0 p-4">
								<p className="spec-label">Where we work</p>
								<p className="text-on-dark mt-2 flex items-center gap-2 text-[0.9375rem] font-semibold tracking-[-0.02em]">
									Santa Cruz County and the foothills
									<ArrowRight
										aria-hidden="true"
										className="text-primary-bright size-4 shrink-0 transition-transform group-hover:translate-x-1"
									/>
								</p>
							</div>
						</div>
					</Link>
				</NavigationMenuLink>
			</div>

			<MegaFooter
				action={freeQuoteHref as Route}
				actionLabel={freeQuoteCtaLabel}
				showAction={quoteEmailReady}
			/>
		</div>
	)
}

export function SiteHeaderNav({
	quoteEmailReady,
}: {
	quoteEmailReady: boolean
}) {
	return (
		<NavigationMenu
			className="static hidden max-w-none flex-1 justify-center @min-[64rem]/header:flex"
			aria-label="Primary navigation"
		>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuLink asChild>
						<Link
							prefetch={false}
							className={cn(navigationMenuTriggerStyle(), triggerClassName)}
							href={"/" as Route}
						>
							Home
						</Link>
					</NavigationMenuLink>
				</NavigationMenuItem>

				<NavigationMenuItem>
					<NavigationMenuTrigger className={triggerClassName}>
						Services
					</NavigationMenuTrigger>
					<NavigationMenuContent>
						<ServicesMegaMenu />
					</NavigationMenuContent>
				</NavigationMenuItem>

				{midNavLinks.map((item) => (
					<NavigationMenuItem key={item.href}>
						<NavigationMenuLink asChild>
							<Link
								prefetch={false}
								className={cn(navigationMenuTriggerStyle(), triggerClassName)}
								href={item.href as Route}
							>
								{item.label}
							</Link>
						</NavigationMenuLink>
					</NavigationMenuItem>
				))}

				<NavigationMenuItem>
					<NavigationMenuTrigger className={triggerClassName}>
						Company
					</NavigationMenuTrigger>
					<NavigationMenuContent>
						<CompanyMegaMenu quoteEmailReady={quoteEmailReady} />
					</NavigationMenuContent>
				</NavigationMenuItem>
			</NavigationMenuList>
		</NavigationMenu>
	)
}
