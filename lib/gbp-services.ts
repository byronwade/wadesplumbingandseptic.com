import { serviceWorkLabel } from "@/lib/answer-first"

/**
 * Focused Google Business Profile service names mapped to live website pages.
 * Used so Service JSON-LD `serviceType` (and CI) match the names Google is
 * asked to list, without stuffing those strings into every title.
 */
export const gbpRecommendedServices = [
	{ name: "Residential Plumbing", slug: "residential-plumbing" },
	{ name: "Commercial Plumbing", slug: "commercial-plumbing-maintenance" },
	{ name: "New Construction Plumbing", slug: "new-construction-plumbing" },
	{ name: "Drain Cleaning", slug: "drain-cleaning" },
	{ name: "Hydro-Jetting", slug: "hydro-jetting" },
	{ name: "Leak Detection", slug: "leak-detection" },
	{ name: "Water Heater Installation", slug: "water-heater-installation" },
	{
		name: "Tankless Water Heater Installation",
		slug: "tankless-water-heater-installation",
	},
	{ name: "Sewer Camera Inspection", slug: "sewer-camera-inspection" },
	{ name: "Video Pipe Inspections", slug: "video-inspections" },
	{
		name: "Trenchless Sewer Line Replacement",
		slug: "trenchless-sewer-line-replacement",
	},
	{ name: "Pipe Repair and Replacement", slug: "pipe-repair-and-replacement" },
	{
		name: "Water Line Repair and Installation",
		slug: "water-line-repair-and-installation",
	},
	{ name: "Toilet Repair", slug: "toilet-repair" },
	{ name: "Fixture Installation", slug: "fixture-installation" },
	{ name: "Gas Line Repair", slug: "gas-line-repair" },
	{ name: "Sump Pump Installation", slug: "sump-pump-installation" },
	{
		name: "Water Filtration System Installation",
		slug: "water-filtration-system-installation",
	},
	{ name: "Backflow Prevention Testing", slug: "backflow-prevention-testing" },
	{
		name: "Engineered Septic System Installation",
		slug: "engineered-septic-system-installation",
	},
	{ name: "Septic System Installation", slug: "septic-system-installation" },
	{
		name: "Septic Tank Design and Engineering",
		slug: "septic-tank-design-and-engineering",
	},
	{
		name: "Septic Tank Inspection and Assessment",
		slug: "septic-tank-inspection-and-assessment",
	},
	{ name: "Septic System Certification", slug: "septic-system-certification" },
	{
		name: "Septic Tank Repair and Replacement",
		slug: "septic-tank-repair-and-replacement",
	},
	{
		name: "Drainfield / Leach Field Repair and Replacement",
		slug: "drainfield-repair-and-replacement",
	},
	{
		name: "Septic Tank Troubleshooting and Diagnostic Services",
		slug: "septic-tank-troubleshooting-and-diagnostic-services",
	},
	{ name: "Septic System Abandonment", slug: "septic-system-abandonment" },
	{ name: "Commercial Septic Services", slug: "commercial-septic-services" },
	{
		name: "Septic Tank Maintenance and Care",
		slug: "septic-tank-maintenance-and-care",
	},
] as const

export type GbpRecommendedService = (typeof gbpRecommendedServices)[number]

const gbpNameBySlug = new Map<string, string>(
	gbpRecommendedServices.map((service) => [service.slug, service.name]),
)

/** Towns the website does not serve. GBP radius tools often invent these. */
export const unservedTowns = ["Campbell", "Cupertino"] as const

export function gbpServiceType(slug: string, title: string) {
	return gbpNameBySlug.get(slug) ?? serviceWorkLabel(title)
}

export function gbpAlternateName(slug: string, title: string) {
	const gbpName = gbpNameBySlug.get(slug)
	if (!gbpName) return undefined
	const labeled = serviceWorkLabel(title)
	if (normalizeServiceLabel(gbpName) === normalizeServiceLabel(labeled)) {
		return undefined
	}
	return gbpName
}

export function normalizeServiceLabel(value: string) {
	return value
		.toLowerCase()
		.replace(/[/]/g, " ")
		.replace(/-/g, " ")
		.replace(/\s+/g, " ")
		.trim()
}
