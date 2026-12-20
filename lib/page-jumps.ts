import { headingAnchor } from "@/lib/heading-anchors"
import type { ServiceSection } from "@/lib/service-sections"

export type PageJump = {
	id: string
	label: string
}

const MAX_JUMPS = 7
const MAX_LABEL = 22
const PINNED_JUMP_IDS = new Set([
	"get-a-quote",
	"local-pages",
	"towns-we-serve",
])

export function compactJumpLabel(text: string) {
	const value = text.replace(/\s+/g, " ").trim()
	if (/\bfaqs?\b|frequently asked|quick answers/i.test(value)) return "FAQ"
	if (/\bquote\b/i.test(value)) return "Quote"
	if (/\b(price|pricing|costs?)\b/i.test(value)) return "Pricing"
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

function dropLabel(list: PageJump[], labelKey: string) {
	const index = list.findIndex((item) => item.label.toLowerCase() === labelKey)
	if (index !== -1) list.splice(index, 1)
}

export function uniqueJumps(items: Array<PageJump | null | undefined>) {
	const seenIds = new Set<string>()
	const seenLabels = new Set<string>()
	const regular: PageJump[] = []
	const pinned: PageJump[] = []
	for (const item of items) {
		if (!item?.id || seenIds.has(item.id)) continue
		const labelKey = item.label.toLowerCase()
		const isPinned = PINNED_JUMP_IDS.has(item.id)
		if (seenLabels.has(labelKey)) {
			if (!isPinned) continue
			dropLabel(regular, labelKey)
			dropLabel(pinned, labelKey)
		}
		seenIds.add(item.id)
		seenLabels.add(labelKey)
		if (isPinned) pinned.push(item)
		else regular.push(item)
	}
	const room = Math.max(0, MAX_JUMPS - pinned.length)
	return [...regular.slice(0, room), ...pinned]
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
	return sections.map((section) => {
		if (section.kind === "intro" || !section.heading) return null
		return jumpFromHeading(section.heading)
	})
}
