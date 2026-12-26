import { COMPARE_HUB_PATH, compareHub } from "@/lib/compare-guides"
import {
	LEAKS_AND_LOGIC_PATH,
	leaksAndLogicChannel,
} from "@/lib/leaks-and-logic"
import { factsPageQuickFacts, quickFactsPlainText } from "@/lib/quick-reference"
import { quoteEmailConfigured } from "@/lib/quote-request"
import { serviceCategories } from "@/lib/service-categories"
import {
	coverageDependsOnAddress,
	serviceAreaLocations,
	type ServiceAreaLocation,
} from "@/lib/service-areas"
import { resourceNavigation, siteConfig } from "@/lib/site"

/** One-line service summary reused by llms.txt, JSON-LD-adjacent copy, and the facts block. */
export const servicesSummary =
	"Residential and commercial plumbing, drain, sewer, water heater and septic service, including new and engineered septic system installation done alongside engineers"

/** Septic work, as confirmed: install with engineers, not pumping. */
export const septicSummary =
	"system installation (with engineers), not pumping. Directories that list tank pumping are incorrect."

export const notOfferedSummary = "septic tank pumping"

export const quotesSummary = "Free"

/** Weekday hours only, for quoteable sentences that also name Saturday/Sunday closed. */
export function weekdayHoursPhrase() {
	const closedAt = siteConfig.hours.indexOf(". Closed")
	return closedAt === -1
		? siteConfig.hours
		: siteConfig.hours.slice(0, closedAt)
}

/** Visible quote CTA used on service, town, and contact conversion paths. */
export const freeQuoteCtaLabel = "Get a Free Quote"
/** Shown when quote email cannot be delivered, so Call stays the conversion path. */
export const callForFreeQuoteLabel = "Call for a free quote"
export const freeQuotePath = "/contact"
/** Contact-page quote section fragment. Quote CTAs deep-link here. */
export const freeQuoteHash = "quote"
export const freeQuoteHref = `${freeQuotePath}#${freeQuoteHash}`

/**
 * High-intent services named in the short llms.txt index. Full catalog and
 * page text live in llms-full.txt so this file stays a summary.
 */
export const coreServiceSlugs = [
	"drain-cleaning",
	"leak-detection",
	"pipe-repair-and-replacement",
	"water-heater-installation",
	"hydro-jetting",
	"septic-system-installation",
	"engineered-septic-system-installation",
	"septic-tank-repair-and-replacement",
] as const

/** Guides worth quoting when someone asks how to choose a plumber or septic system. */
export const bestGuideHrefs = [
	"/how-to-locate-trustworthy-plumbing-services-nearby",
	COMPARE_HUB_PATH,
	"/compare/conventional-vs-engineered-septic",
	"/compare/septic-repair-vs-replacement",
	"/compare/hydro-jetting-vs-snaking",
	"/compare/repair-vs-replace-water-heater",
	"/compare/tank-vs-tankless-water-heater",
	"/compare/heat-pump-vs-gas-tankless-water-heater",
	"/compare/copper-vs-pex-repiping",
	"/compare/trenchless-vs-open-trench-sewer-replacement",
	"/maintenance-guide",
	"/septic-solutions",
	"/glossary",
] as const

export const factsPagePath = "/facts"
export const factsPageTitle = "Wade's Plumbing & Septic Facts"
export const factsPageEyebrow = "Confirmed facts"
export const factsUpdated = "2026-12-18"
export const factsPageDescription =
	"Confirmed company facts for Wade's Plumbing & Septic. Hours, phone, license, service area, septic installation with engineers, and free quotes."

export const keyPages = [
	{ href: "/", title: "Home" },
	{ href: factsPagePath, title: "Company Facts" },
	{ href: "/services", title: "All Services" },
	{
		href: "/service-category/plumbing",
		title: serviceCategories.plumbing.pageTitle,
	},
	{
		href: "/service-category/septic",
		title: serviceCategories.septic.pageTitle,
	},
	{
		href: "/service-category/commercial",
		title: serviceCategories.commercial.pageTitle,
	},
	{ href: "/service-areas", title: "Service Areas" },
	{ href: "/about-us", title: "About Us" },
	{ href: "/faq", title: "FAQ" },
	{ href: "/testimonials", title: "Customer Reviews" },
	{ href: "/expert-tips", title: "Expert Tips" },
	{ href: COMPARE_HUB_PATH, title: compareHub.breadcrumbLabel },
	{ href: "/leaks-and-logic", title: "Leaks & Logic" },
	{ href: "/glossary", title: "Plumbing & Septic Glossary" },
	{ href: "/glossary/plumbing", title: "Plumbing Glossary" },
	{ href: "/glossary/septic", title: "Septic Glossary" },
	{ href: "/warranties", title: "Warranties" },
	{ href: "/financing", title: "Financing" },
	{ href: "/insurance-claims", title: "Insurance Claim Documentation" },
	{ href: "/rebates", title: "Equipment Rebates" },
	{ href: "/careers", title: "Careers" },
	{ href: "/careers/licensed-plumber", title: "Licensed Plumber" },
	{
		href: "/careers/septic-system-installer",
		title: "Septic System Installer",
	},
	{
		href: "/careers/customer-service-representative",
		title: "Customer Service Representative",
	},
	{ href: "/privacy-policy", title: "Privacy Policy" },
	{ href: "/terms-of-service", title: "Terms of Service" },
	{ href: "/contact", title: "Contact" },
] as const

/** Visible links under the About facts block. */
export const factLinks = [
	{ href: factsPagePath, title: "Company facts" },
	{ href: "/services", title: "All services" },
	{
		href: "/service-offerings/engineered-septic-system-installation",
		title: "Engineered septic installation",
	},
	{ href: "/service-areas", title: "Service area towns" },
	{ href: freeQuoteHref, title: "Request a free quote" },
] as const

/**
 * Every canonical town-hub name from `serviceAreaLocations`. City × service
 * spokes reuse those Place names; they are not extra towns. Keep this the
 * only source for the llms.txt `Towns:` line.
 */
export function servedTowns() {
	return serviceAreaLocations.map((location) => location.name)
}

export function bestGuides() {
	return bestGuideHrefs.map((href) => {
		const item = resourceNavigation.find((entry) => entry.href === href)
		return { href, title: item?.label ?? href }
	})
}

/**
 * How to book a free quote. Production hides the contact form when quote
 * email cannot send, so assistants get call-or-email instead of a form URL.
 */
export function bookFreeQuoteLine(quoteEmailReady = quoteEmailConfigured()) {
	return quoteEmailReady
		? `call ${siteConfig.phone} during office hours or request a free quote at ${siteConfig.url}${freeQuotePath}`
		: `call ${siteConfig.phone} during office hours or email ${siteConfig.email}`
}

/** FAQ and Quick-answer booking clause after hours. */
export function quoteBookingClause(quoteEmailReady = quoteEmailConfigured()) {
	return quoteEmailReady
		? `or request a free quote at ${siteConfig.url}${freeQuotePath}`
		: `or email ${siteConfig.email}`
}

export type PublicFactRow = {
	term: string
	detail: string
}

/** Compact strip used on service pages: license, area, hours, pricing, how to book. */
export function compactFactRows(
	quoteEmailReady = quoteEmailConfigured(),
): PublicFactRow[] {
	return [
		{ term: "License", detail: siteConfig.licenses },
		{ term: "Service area", detail: siteConfig.serviceArea },
		{ term: "Hours", detail: `${siteConfig.hours}.` },
		{ term: "Pricing", detail: siteConfig.pricing },
		{
			term: "How to book",
			detail: quoteEmailReady
				? `Call ${siteConfig.phone} or request a free quote.`
				: `Call ${siteConfig.phone} or email ${siteConfig.email}.`,
		},
	]
}

/** Crawlable facts. Every value is from siteConfig or the lists above. */
export function publicFactRows(
	quoteEmailReady = quoteEmailConfigured(),
): PublicFactRow[] {
	return [
		{ term: "Business", detail: siteConfig.name },
		{ term: "Promise", detail: siteConfig.brandPromise },
		{ term: "What we do", detail: siteConfig.description },
		{ term: "Services", detail: servicesSummary },
		{
			term: "Septic",
			detail:
				"Installation alongside engineers, including engineered systems. Does not pump septic tanks.",
		},
		{ term: "Not offered", detail: "Does not pump septic tanks." },
		{ term: "Service area", detail: siteConfig.serviceArea },
		{ term: "Towns", detail: servedTowns().join(", ") },
		{ term: "Hours", detail: siteConfig.hours },
		{
			term: "Quotes",
			detail: quoteEmailReady
				? `Free. Call ${siteConfig.phone} during office hours or request a quote on the contact page.`
				: `Free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
		},
		{ term: "Pricing", detail: siteConfig.pricing },
		{ term: "Phone", detail: siteConfig.phone },
		{ term: "Email", detail: siteConfig.email },
		{ term: "License", detail: siteConfig.licenses },
		{ term: "Office", detail: siteConfig.address.display },
		{
			term: "Leaks & Logic",
			detail: `Plumber Byron Wade's YouTube plumbing education channel: ${leaksAndLogicChannel.url}. Written guides: ${siteConfig.url}${LEAKS_AND_LOGIC_PATH}.`,
		},
	]
}

/** Plain-text facts block for /llms-full.txt and assistants that skip HTML. */
export function factsPlainText() {
	const company = publicFactRows()
		.map((row) => `${row.term}: ${row.detail}`)
		.join("\n")
	return `${company}\n\n${quickFactsPlainText(factsPageQuickFacts)}`
}

/**
 * Visible FAQs on /facts, also published as FAQPage schema. Answers stay
 * inside siteConfig so they cannot drift from the definition list.
 */
export type AssistantFaq = {
	question: string
	answer: string
}

/**
 * Questions people type into ChatGPT, Perplexity, and Google AI. Answers stay
 * inside siteConfig so they cannot claim "best", uniqueness, or extra services.
 */
export function assistantIntentFaqs({
	place,
	confirmAddress = false,
}: {
	place: string
	confirmAddress?: boolean
}): AssistantFaq[] {
	const coverage = confirmAddress
		? `${siteConfig.name} is a plumber and septic installer for selected addresses in ${place}, near the Santa Cruz County line, not full-town coverage. Call ${siteConfig.phone} with the property address to confirm.`
		: `${siteConfig.name} is a plumber and septic installer serving ${place}.`
	const book = `Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`
	return [
		{
			question: `Who is a licensed plumber in ${place}?`,
			answer: `${coverage} We hold ${siteConfig.licenses}. ${book}`,
		},
		{
			question: `Who installs septic systems in ${place}?`,
			answer: `${coverage} Septic work is system installation with engineers, not tank pumping. We hold ${siteConfig.licenses}. ${book}`,
		},
	]
}

export function townAssistantFaqs(location: ServiceAreaLocation) {
	const place = location.name
	const confirmAddress = coverageDependsOnAddress(location)
	const book = `Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`
	return [
		...assistantIntentFaqs({
			place,
			confirmAddress,
		}),
		{
			question: `What are Wade's office hours for plumbing and septic work in ${place}?`,
			answer: `Office hours are ${siteConfig.hours}. ${book}`,
		},
		{
			question: `How do I get a free quote for plumbing or septic work in ${place}?`,
			answer: `${book} ${siteConfig.pricing}`,
		},
	]
}

/**
 * Santa Cruz County Environmental Health requires a sewage disposal permit
 * to install or replace an OWTS. Design is a qualified professional's work;
 * Wade's installs to that plan. Keep these off town hubs for Los Gatos and
 * Saratoga, which use Santa Clara County permitting.
 */
export function septicInstallPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to install a septic system in Santa Cruz County?",
		answer: `Yes. Santa Cruz County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Perc tests and the design come from a qualified professional. ${siteConfig.name} installs to the permitted plan and does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function septicDesignVersusInstallFaq(): AssistantFaq {
	return {
		question:
			"Who designs a septic system in Santa Cruz County, and who installs it?",
		answer: `County Environmental Health says soil studies, percolation tests, and system designs are prepared by a California registered civil engineer, professional geologist, registered environmental health specialist, or another professional the county approves. Installation is contractor work under Class A, Class B, C-36, or C-42. A Class B holder may install a system only as part of new construction. ${siteConfig.name} holds ${siteConfig.licenses} and installs to that design. Wade's does not replace the engineer and does not pump tanks. Quotes are free.`,
	}
}

export function waterHeaterInstallFaq(): AssistantFaq {
	return {
		question: "Who installs water heaters in Santa Cruz County?",
		answer: `${siteConfig.name} installs and replaces tank and tankless water heaters for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function waterHeaterPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to replace a water heater in Santa Cruz County?",
		answer: `In unincorporated Santa Cruz County, yes. County Building Permits says a plumbing permit is required to replace a water heater. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. ${siteConfig.name} pulls the permit for the work we do. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function drainCleaningFaq(): AssistantFaq {
	return {
		question: "Who does drain cleaning in Santa Cruz County?",
		answer: `${siteConfig.name} clears slow sinks, tubs, toilets, and main lines for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function drainCleaningPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to clear a clogged drain in Santa Cruz County?",
		answer: `Clearing a clog through an existing fixture or cleanout is not a pipe replacement. Santa Cruz County Building Permits requires a plumbing permit when drainage piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function hydroJettingFaq(): AssistantFaq {
	return {
		question: "Who does hydro jetting in Santa Cruz County?",
		answer: `${siteConfig.name} hydro jets drain and sewer lines for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function hydroJettingPermitFaq(): AssistantFaq {
	return {
		question: "Do I need a permit to hydro jet a drain in Santa Cruz County?",
		answer: `Jetting through an existing fixture or cleanout is not a pipe replacement. Santa Cruz County Building Permits requires a plumbing permit when drainage piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function leakDetectionFaq(): AssistantFaq {
	return {
		question: "Who does leak detection in Santa Cruz County?",
		answer: `${siteConfig.name} finds hidden plumbing leaks for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function leakDetectionPermitFaq(): AssistantFaq {
	return {
		question: "Do I need a permit to find or fix a leak in Santa Cruz County?",
		answer: `Finding a leak is locating work, not a pipe replacement. Santa Cruz County Building Permits lists repairing leaks in pipes, valves, or fixtures as exempt when the repair does not replace or rearrange those parts. Replacing a run, rerouting an under-slab line, or rearranging piping needs a permit in the unincorporated county. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function pipeRepairFaq(): AssistantFaq {
	return {
		question: "Who does pipe repair and replacement in Santa Cruz County?",
		answer: `${siteConfig.name} repairs failed pipe sections and repipes Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function pipeRepairPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to repair or replace pipes in Santa Cruz County?",
		answer: `Santa Cruz County Building Permits lists repairing leaks in pipes, valves, or fixtures as exempt when the repair does not replace or rearrange those parts. Replacing a run, rearranging piping, or a whole-house repipe needs a permit in the unincorporated county. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function engineeredSepticInstallFaq(): AssistantFaq {
	return {
		question: "Who installs engineered septic systems in Santa Cruz County?",
		answer: `${siteConfig.name} installs engineered (enhanced or alternative) septic systems for Santa Cruz County homes, with your engineer. We hold ${siteConfig.licenses}. Perc tests and the design come from a qualified professional. Wade's does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function engineeredSepticWhenNeededFaq(): AssistantFaq {
	return {
		question:
			"When is an engineered septic system needed in Santa Cruz County?",
		answer: `When a conventional tank and gravity leach field cannot meet county standards for slope, soil, groundwater separation, setbacks, or usable space. Santa Cruz County Environmental Health allows enhanced treatment or alternative dispersal in those cases. Perc tests and the design come from a qualified professional. ${siteConfig.name} installs to the permitted plan and does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function septicTankRepairFaq(): AssistantFaq {
	return {
		question: "Who repairs and replaces septic tanks in Santa Cruz County?",
		answer: `${siteConfig.name} repairs and replaces septic tanks for Santa Cruz County homes. We hold ${siteConfig.licenses}. Perc tests and a new design come from a qualified professional when the county requires them. Wade's does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function septicTankRepairPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to repair or replace a septic tank in Santa Cruz County?",
		answer: `Often yes for replacement, and sometimes for repair. Santa Cruz County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Replacement of sanitary tees, effluent filters, and lids is listed as minor maintenance that does not require a permit. ${siteConfig.name} installs to the permitted plan and does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function trenchlessSewerFaq(): AssistantFaq {
	return {
		question:
			"Who does trenchless sewer line replacement in Santa Cruz County?",
		answer: `${siteConfig.name} replaces failed building sewers for Santa Cruz County homes, including pipe bursting or lining when the camera says the pipe qualifies. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function trenchlessSewerPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to replace a sewer line in Santa Cruz County?",
		answer: `Yes, in the unincorporated county, replacing a building sewer is drainage piping work. Santa Cruz County Building Permits requires a plumbing permit when drainage piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function waterLineRepairFaq(): AssistantFaq {
	return {
		question: "Who does water line repair in Santa Cruz County?",
		answer: `${siteConfig.name} repairs and replaces water service lines from the meter or well to Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function waterLinePermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to replace a water line in Santa Cruz County?",
		answer: `In unincorporated Santa Cruz County, yes, if the repair replaces or rearranges piping. Santa Cruz County Building Permits lists repairing leaks in pipes, valves, or fixtures as exempt when the repair does not replace or rearrange those parts. Replacing the service line needs a permit. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function toiletRepairFaq(): AssistantFaq {
	return {
		question: "Who does toilet repair in Santa Cruz County?",
		answer: `${siteConfig.name} repairs running, leaking, and clogged toilets for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function toiletRepairPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to repair or replace a toilet in Santa Cruz County?",
		answer: `A flapper or fill valve is a fixture leak repair. Santa Cruz County Building Permits lists repairing leaks in pipes, valves, or fixtures as exempt when the repair does not replace or rearrange those parts. Replacing the toilet is a fixture replacement and needs a permit in the unincorporated county. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function gasLineRepairFaq(): AssistantFaq {
	return {
		question: "Who does gas line repair in Santa Cruz County?",
		answer: `${siteConfig.name} repairs house-side natural gas and propane piping for Santa Cruz County homes after the area has been cleared. We hold ${siteConfig.licenses}. If you smell gas, leave and call 911, then the gas utility. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function gasLinePermitFaq(): AssistantFaq {
	return {
		question: "Do I need a permit to repair a gas line in Santa Cruz County?",
		answer: `Replacing or rerouting gas piping needs a permit in the unincorporated county. Santa Cruz County Building Permits requires a plumbing permit when gas piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function septicInspectionFaq(): AssistantFaq {
	return {
		question: "Who inspects septic tanks in Santa Cruz County?",
		answer: `${siteConfig.name} inspects septic tanks and drainfields for Santa Cruz County homes. We hold ${siteConfig.licenses}. If the system cannot stay, we install the repair or replacement with your engineer. Wade's does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function septicInspectionSaleFaq(): AssistantFaq {
	return {
		question:
			"Is a septic inspection the same as the county sale pumping report?",
		answer: `No. For a Santa Cruz County point-of-sale transfer, the county's Rural Real Estate Sales page says the seller must have the system pumped and inspected. The pumping report and the 250 gallon flow test come from a registered liquid waste hauler. Wade's inspects and writes findings. Wade's does not empty tanks and does not produce that hauler report. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function sewerCameraFaq(): AssistantFaq {
	return {
		question: "Who does sewer camera inspection in Santa Cruz County?",
		answer: `${siteConfig.name} cameras building sewers for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function sewerCameraPermitFaq(): AssistantFaq {
	return {
		question: "Do I need a permit to camera a sewer line in Santa Cruz County?",
		answer: `Running a camera through an existing cleanout is not a pipe replacement. Santa Cruz County Building Permits requires a plumbing permit when drainage piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function tanklessWaterHeaterFaq(): AssistantFaq {
	return {
		question: "Who installs tankless water heaters in Santa Cruz County?",
		answer: `${siteConfig.name} installs tankless water heaters for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function tanklessWaterHeaterPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to install a tankless water heater in Santa Cruz County?",
		answer: `In unincorporated Santa Cruz County, yes. County Building Permits says a plumbing permit is required to replace a water heater. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function leachFieldFaq(): AssistantFaq {
	return {
		question: "Who repairs leach fields in Santa Cruz County?",
		answer: `${siteConfig.name} repairs and replaces leach fields for Santa Cruz County homes, with your engineer. We hold ${siteConfig.licenses}. Wade's does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function leachFieldPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to repair or replace a leach field in Santa Cruz County?",
		answer: `Yes, for replacement, and often for repair. Santa Cruz County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Perc tests and the design come from a qualified professional. ${siteConfig.name} installs to the permitted plan and does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function showerRepairFaq(): AssistantFaq {
	return {
		question: "Who does shower repair in Santa Cruz County?",
		answer: `${siteConfig.name} repairs and installs showers for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function showerRepairPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to repair or replace a shower in Santa Cruz County?",
		answer: `A cartridge or head swap is often a fixture leak repair. Santa Cruz County Building Permits lists repairing leaks in pipes, valves, or fixtures as exempt when the repair does not replace or rearrange those parts. Replacing the shower valve or installing a new shower needs a permit in the unincorporated county. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function fixtureInstallFaq(): AssistantFaq {
	return {
		question: "Who installs plumbing fixtures in Santa Cruz County?",
		answer: `${siteConfig.name} installs sinks, faucets, toilets, and related trim for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function fixtureInstallPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to install a plumbing fixture in Santa Cruz County?",
		answer: `Yes, in the unincorporated county, when you replace the fixture. Santa Cruz County Building Permits requires a plumbing permit when a fixture is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function sumpPumpFaq(): AssistantFaq {
	return {
		question: "Who installs sump pumps in Santa Cruz County?",
		answer: `${siteConfig.name} installs groundwater sump pumps for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function sumpPumpPermitFaq(): AssistantFaq {
	return {
		question: "Do I need a permit to install a sump pump in Santa Cruz County?",
		answer: `New drainage piping needs a permit in the unincorporated county. Santa Cruz County Building Permits requires a plumbing permit when drainage piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function garbageDisposalFaq(): AssistantFaq {
	return {
		question: "Who installs garbage disposals in Santa Cruz County?",
		answer: `${siteConfig.name} installs and replaces garbage disposals for Santa Cruz County kitchens. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function garbageDisposalPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to install a garbage disposal in Santa Cruz County?",
		answer: `In unincorporated Santa Cruz County, installing or replacing a disposal is fixture work. Santa Cruz County Building Permits requires a plumbing permit when a fixture is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function commercialDrainCleaningFaq(): AssistantFaq {
	return {
		question: "Who does commercial drain cleaning in Santa Cruz County?",
		answer: `${siteConfig.name} cleans commercial drains for Santa Cruz County restaurants, shops, and offices. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function commercialDrainCleaningPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to clear a commercial drain in Santa Cruz County?",
		answer: `Clearing a clog through an existing fixture or cleanout is not a pipe replacement. Santa Cruz County Building Permits requires a plumbing permit when drainage piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function greaseTrapCleaningFaq(): AssistantFaq {
	return {
		question: "Who cleans grease traps in Santa Cruz County?",
		answer: `${siteConfig.name} cleans grease traps and FOG interceptors for Santa Cruz County restaurants and commercial kitchens. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function greaseTrapCleaningPermitFaq(): AssistantFaq {
	return {
		question: "Do I need a permit to clean a grease trap in Santa Cruz County?",
		answer: `Cleaning an existing interceptor is not a pipe replacement. Santa Cruz County Building Permits requires a plumbing permit when drainage piping or a fixture is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function waterFiltrationFaq(): AssistantFaq {
	return {
		question: "Who installs water filtration systems in Santa Cruz County?",
		answer: `${siteConfig.name} installs whole-house and point-of-use water filters for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function waterFiltrationPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to install a water filter in Santa Cruz County?",
		answer: `In unincorporated Santa Cruz County, yes, when treating equipment is installed. Santa Cruz County Building Permits requires a plumbing permit when water heating or treating equipment is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function backflowTestingFaq(): AssistantFaq {
	return {
		question: "Who tests backflow prevention assemblies in Santa Cruz County?",
		answer: `${siteConfig.name} tests backflow prevention assemblies for Santa Cruz County properties. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function backflowTestingPermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to test a backflow assembly in Santa Cruz County?",
		answer: `Testing an existing assembly is not a pipe replacement. Santa Cruz County Building Permits requires a plumbing permit when plumbing is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function septicUpgradeFaq(): AssistantFaq {
	return {
		question: "Who installs septic system upgrades in Santa Cruz County?",
		answer: `${siteConfig.name} installs septic system upgrades for Santa Cruz County homes with your engineer. We hold ${siteConfig.licenses}. Wade's does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function septicUpgradePermitFaq(): AssistantFaq {
	return {
		question:
			"Do I need a permit to upgrade a septic system in Santa Cruz County?",
		answer: `Yes. Santa Cruz County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Perc tests and the design come from a qualified professional. Wade's installs to the permitted plan. Wade's does not pump tanks. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function drainLineInspectionFaq(): AssistantFaq {
	return {
		question: "Who does drain line inspections in Santa Cruz County?",
		answer: `${siteConfig.name} cameras interior drain lines for Santa Cruz County homes. We hold ${siteConfig.licenses}. Quotes are free. Call ${siteConfig.phone} during office hours (${weekdayHoursPhrase()}, closed Saturday and Sunday) or email ${siteConfig.email}.`,
	}
}

export function drainLineInspectionPermitFaq(): AssistantFaq {
	return {
		question: "Do I need a permit to camera a drain line in Santa Cruz County?",
		answer: `Running a camera through an existing cleanout is not a pipe replacement. Santa Cruz County Building Permits requires a plumbing permit when drainage piping is installed, altered, repaired, or replaced, unless the California Plumbing Code or County ordinance exempts the work. Confirm the rule with your city if you live in Santa Cruz, Capitola, Scotts Valley, or Watsonville. Quotes are free. Call ${siteConfig.phone} during office hours or email ${siteConfig.email}.`,
	}
}

export function factsFaqs() {
	return [
		...assistantIntentFaqs({ place: "Santa Cruz County" }),
		septicInstallPermitFaq(),
		septicDesignVersusInstallFaq(),
		waterHeaterInstallFaq(),
		waterHeaterPermitFaq(),
		drainCleaningFaq(),
		drainCleaningPermitFaq(),
		hydroJettingFaq(),
		hydroJettingPermitFaq(),
		leakDetectionFaq(),
		leakDetectionPermitFaq(),
		pipeRepairFaq(),
		pipeRepairPermitFaq(),
		engineeredSepticInstallFaq(),
		engineeredSepticWhenNeededFaq(),
		septicTankRepairFaq(),
		septicTankRepairPermitFaq(),
		trenchlessSewerFaq(),
		trenchlessSewerPermitFaq(),
		waterLineRepairFaq(),
		waterLinePermitFaq(),
		toiletRepairFaq(),
		toiletRepairPermitFaq(),
		gasLineRepairFaq(),
		gasLinePermitFaq(),
		septicInspectionFaq(),
		septicInspectionSaleFaq(),
		sewerCameraFaq(),
		sewerCameraPermitFaq(),
		tanklessWaterHeaterFaq(),
		tanklessWaterHeaterPermitFaq(),
		leachFieldFaq(),
		leachFieldPermitFaq(),
		showerRepairFaq(),
		showerRepairPermitFaq(),
		fixtureInstallFaq(),
		fixtureInstallPermitFaq(),
		sumpPumpFaq(),
		sumpPumpPermitFaq(),
		garbageDisposalFaq(),
		garbageDisposalPermitFaq(),
		commercialDrainCleaningFaq(),
		commercialDrainCleaningPermitFaq(),
		greaseTrapCleaningFaq(),
		greaseTrapCleaningPermitFaq(),
		waterFiltrationFaq(),
		waterFiltrationPermitFaq(),
		backflowTestingFaq(),
		backflowTestingPermitFaq(),
		septicUpgradeFaq(),
		septicUpgradePermitFaq(),
		drainLineInspectionFaq(),
		drainLineInspectionPermitFaq(),
		{
			question: "What does Wade's Plumbing & Septic do?",
			answer: `${siteConfig.name} is a family-owned plumbing and septic company in ${siteConfig.address.city}, California. ${servicesSummary}.`,
		},
		{
			question: "Does Wade's pump septic tanks?",
			answer:
				"No. Wade's Plumbing & Septic does not offer septic tank pumping. Septic work is installation alongside engineers, including engineered systems. For routine pumping, contact a septic pumping company.",
		},
		{
			question: "Are quotes free, and how is pricing set?",
			answer: `Yes, quotes are free. ${siteConfig.pricing}`,
		},
		{
			question: "What are your hours?",
			answer: `Office hours are ${siteConfig.hours}. Call ${siteConfig.phone} during those hours or email ${siteConfig.email}.`,
		},
		{
			question: "What areas do you serve?",
			answer: `We serve ${siteConfig.serviceArea}. Call with the street address if you are unsure.`,
		},
		{
			question: "What contractor license does Wade's hold?",
			answer: `Wade's holds ${siteConfig.licenses}.`,
		},
	]
}
