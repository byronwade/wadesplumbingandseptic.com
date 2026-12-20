import { headingAnchor } from "@/lib/heading-anchors"
import type { ServiceSection } from "@/lib/service-sections"

export type PageJump = {
	id: string
	label: string
}

const MAX_JUMPS = 7
const MAX_LABEL = 22

export function compactJumpLabel(text: string) {
	const value = text.replace(/\s+/g, " ").trim()
	if (/\bfaqs?\b|frequently asked|quick answers/i.test(value)) return "FAQ"
	if (/\b(price|pricing|quote|cost)\b/i.test(value)) return "Quote"
	if (/what we do not|what we don.?t do|not offer|not do\b/i.test(value)) {
		return "Not offered"
	}
	if (/what we do|what the job/i.test(value)) return "What we do"
	if (/why this matters|local context|local details/i.test(value)) {
		return "Local details"
	}
	if (
		/common local issues|homeowners call about|signs|watch for/i.test(value)
	) {
		return "Issues"
	}
	if (/\bprocess\b|how we work|how it works/i.test(value)) return "Process"
	if (/towns we serve|other cities/i.test(value)) return "Towns"
	if (/\bsources?\b|citations?/i.test(value)) return "Sources"
	if (/\bpermits?\b/i.test(value)) return "Permits"
	if (/\bseptic\b/i.test(value) && /install/i.test(value)) return "Septic"
	if (/plumbing/i.test(value) && /\b(does|do in)\b/i.test(value)) {
		return "What we do"
	}
	if (/weather|roots|coastal/i.test(value)) return "Conditions"
	if (/city sewer|city water/i.test(value)) return "Local details"

	const clause = value.split(",")[0]?.trim() || value
	if (clause.length <= MAX_LABEL) return clause
	const clipped = clause.slice(0, MAX_LABEL - 1).replace(/\s+\S*$/, "")
	return clipped || clause.slice(0, MAX_LABEL)
}

export function jumpFromHeading(heading: string): PageJump | null {
	const text = heading.replace(/\s+/g, " ").trim()
	const id = headingAnchor(text)
	if (!id) return null
	return { id, label: compactJumpLabel(text) }
}

export function uniqueJumps(items: Array<PageJump | null | undefined>) {
	const seenIds = new Set<string>()
	const seenLabels = new Set<string>()
	const jumps: PageJump[] = []
	for (const item of items) {
		if (!item?.id || seenIds.has(item.id)) continue
		const labelKey = item.label.toLowerCase()
		if (seenLabels.has(labelKey)) continue
		seenIds.add(item.id)
		seenLabels.add(labelKey)
		jumps.push(item)
	}
	return jumps.slice(0, MAX_JUMPS)
}

export function jumpsFromHeadings(
	headings: Array<{ id?: string; text: string }>,
) {
	return uniqueJumps(
		headings.map((heading) =>
			heading.id
				? { id: heading.id, label: compactJumpLabel(heading.text) }
				: jumpFromHeading(heading.text),
		),
	)
}

export function jumpsFromServiceSections(sections: ServiceSection[]) {
	return uniqueJumps(
		sections.map((section) => {
			if (section.kind === "intro" || !section.heading) return null
			return jumpFromHeading(section.heading)
		}),
	)
}
