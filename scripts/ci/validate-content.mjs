#!/usr/bin/env node
import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

const ROOT = path.join(process.cwd(), "content")
const COLLECTIONS = ["pages", "posts", "services"]

const required = ["title", "description"]
const errors = []
const warnings = []
let count = 0
const postTitleFiles = new Map()
const postDescriptionFiles = new Map()

function walk(dir) {
	if (!fs.existsSync(dir)) return []
	return fs
		.readdirSync(dir, { withFileTypes: true, recursive: true })
		.filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
		.map((entry) => path.join(entry.parentPath, entry.name))
}

/** Markdown body as one line of reader-visible text. */
function plainText(markdown) {
	return markdown
		.replace(/!\[[^\]]*\]\([^)]*\)/g, "")
		.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
		.replace(/[#>*_\\]/g, "")
		.replace(/\s+/g, " ")
		.trim()
}

for (const collection of COLLECTIONS) {
	const files = walk(path.join(ROOT, collection))
	if (files.length === 0) {
		errors.push(`Collection missing or empty: ${collection}`)
		continue
	}

	for (const file of files) {
		count += 1
		const source = fs.readFileSync(file, "utf8")
		let data
		let body
		try {
			;({ data, content: body } = matter(source))
		} catch (error) {
			errors.push(`${file}: invalid frontmatter (${error.message})`)
			continue
		}

		for (const key of required) {
			if (!data[key] || String(data[key]).trim() === "") {
				errors.push(`${file}: missing frontmatter field "${key}"`)
			}
		}

		if (collection === "posts" && !data.date) {
			warnings.push(`${file}: post missing date`)
		}

		if (collection === "posts" && !data.updated) {
			errors.push(
				`${file}: post missing updated (BlogPosting dateModified must match the refresh day)`,
			)
		}

		if (!data.date && !data.updated) {
			errors.push(
				`${file}: missing date or updated (sitemap lastmod cannot use file mtime)`,
			)
		}

		if (data.image && typeof data.image === "string") {
			const imagePath = data.image.startsWith("/")
				? path.join(process.cwd(), "public", data.image)
				: null
			if (imagePath && !fs.existsSync(imagePath)) {
				warnings.push(`${file}: image not found at public${data.image}`)
			}
		}

		// Dash punctuation is banned site-wide (see AGENTS.md).
		if (
			source.includes("\u2014") ||
			source.includes("&mdash;") ||
			source.includes("&#8212;")
		) {
			errors.push(
				`${file}: em dash (U+2014) is not allowed; use parentheses, a comma, a colon, or a new sentence`,
			)
		}

		if (
			source.includes("\u2013") ||
			source.includes("&ndash;") ||
			source.includes("&#8211;")
		) {
			errors.push(
				`${file}: en dash (U+2013) is not allowed; use "to"/"through" for ranges, or other real punctuation`,
			)
		}

		// Spaced hyphen asides ("word - word"), excluding markdown list markers.
		// An escaped "\-" renders the same hyphen, so it counts too.
		if (/(?<=\S) \\?- (?=\S)/.test(source)) {
			errors.push(
				`${file}: spaced hyphen aside (" - ") is not allowed; use parentheses, a comma, a colon, or a new sentence`,
			)
		}

		const emails = source.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? []
		for (const email of emails) {
			if (email.toLowerCase() !== "support@wadesinc.io") {
				errors.push(
					`${file}: email "${email}" is not allowed; use support@wadesinc.io`,
				)
			}
		}

		const title = String(data.title ?? "")
		if (
			/Effortless|Optimize Your|Top-Quality|Ensure Optimal|Boost Business|Clear Pipes Guaranteed|Transform Your/i.test(
				title,
			)
		) {
			errors.push(
				`${file}: spammy/AI-ish title pattern; lead with the service noun and geo (e.g. "Drain Cleaning in Santa Cruz County")`,
			)
		}
		if (
			collection === "posts" &&
			(/^(?:Best|Top|Efficient|Reliable)\b/i.test(title) ||
				/\bUpgrade Your\b/i.test(title))
		) {
			errors.push(
				`${file}: marketing title ("${title}"); lead with the topic and Santa Cruz County, not Best/Top/Efficient/Reliable/Upgrade Your`,
			)
		}

		const description = String(data.description ?? "")
		if (/In This Guide/i.test(description) || /min read/i.test(description)) {
			errors.push(
				`${file}: description looks like a table-of-contents leak; rewrite the meta description`,
			)
		}
		if (/…/.test(description) || /\.\.\.$/.test(description.trim())) {
			errors.push(
				`${file}: description is truncated with an ellipsis; finish the sentence`,
			)
		}
		// WordPress excerpts copied the body's opening words and added a period
		// wherever they stopped ("the average home wastes up to 180."). Snippets
		// and llms.txt then quote a sentence that ends mid-thought.
		const opening = description.replace(/\s+/g, " ").trim().replace(/\.$/, "")
		const bodyText = plainText(body)
		const at = bodyText.indexOf(opening)
		if (
			description.trim().endsWith(".") &&
			opening.length > 40 &&
			at !== -1 &&
			/^\s*[^\s.!?]/.test(bodyText.slice(at + opening.length))
		) {
			errors.push(
				`${file}: description stops mid-sentence ("…${opening.slice(-30)}."); end on a complete sentence`,
			)
		}
		const descLen = description.replace(/\s+/g, " ").trim().length
		if (descLen > 155) {
			errors.push(
				`${file}: description is ${descLen} characters (max 155); finish a complete sentence instead of relying on truncation`,
			)
		}
		if (descLen > 0 && descLen < 120) {
			errors.push(
				`${file}: description is ${descLen} characters (min 120); write a complete 120-155 character sentence`,
			)
		}

		if (
			/\[Current Date\]/i.test(source) ||
			/\[Insert[^\]]*\]/i.test(source) ||
			/TODO:?\s*replace/i.test(source)
		) {
			errors.push(
				`${file}: unresolved content placeholder (e.g. [Current Date])`,
			)
		}

		// WordPress import leftovers: truncated entities, half-written links and
		// section labels that lost their styling and now read as stray lines.
		const prose = body.replace(/^```[\s\S]*?^```/gm, "")
		const entity = prose.match(
			/&(?:amp|nbsp|quot|apos|lt|gt|#\d+|#x[0-9a-f]+)(?![0-9a-z;])/i,
		)
		if (entity) {
			errors.push(
				`${file}: truncated HTML entity "${entity[0]}"; finish the sentence with plain text`,
			)
		}
		for (const paragraph of prose.split(/\n\s*\n/)) {
			const unclosed = paragraph.replace(/\s+/g, " ").match(/(?<!\\)\[[^\]]*$/)
			if (unclosed) {
				errors.push(
					`${file}: unclosed markdown link "${unclosed[0].slice(0, 40)}"; close it as [text](/path/)`,
				)
			}
		}
		// Imported citations used the address itself as link text and were glued
		// to the previous word ("failure[www2.santacruzcountyca.gov](…)"). Readers
		// get no source name and narrow screens break the address mid-word.
		for (const [link, text] of prose.matchAll(
			/\[([^\]]*)\]\(https?:\/\/[^)\s]+\)/g,
		)) {
			const label = text.replace(/[()[\],]/g, "").trim()
			if (
				label !== "wadesplumbingandseptic.com" &&
				(/^https?:\/\//i.test(label) || /^[\w-]+(?:\.[\w-]+)+\/?$/.test(label))
			) {
				errors.push(
					`${file}: link text "${text}" is a bare web address; name the source, e.g. [County LAMP update](https://…)`,
				)
			}
			if (label === "") {
				errors.push(
					`${file}: link "${link.slice(0, 40)}" has no readable text; merge it into the neighbouring citation`,
				)
			}
		}
		const glued = prose.match(/[\p{L}\p{N}.,;:)]\[[^\]]+\]\(https?:\/\//u)
		if (glued) {
			errors.push(
				`${file}: external link glued to the previous word "${glued[0]}"; add a space or wrap the citation in parentheses`,
			)
		}
		// Google News RSS wrappers hide the publisher, redirect through Google and
		// once pointed an article at Arizona's Santa Cruz River.
		if (/\]\(https?:\/\/news\.google\.com\//i.test(prose)) {
			errors.push(
				`${file}: Google News link; open it, check the article fits the post, then link the publisher's own URL or drop the citation`,
			)
		}
		const vagueLabel = prose.match(/\[Reference from [^\]]*\]/i)
		if (vagueLabel) {
			errors.push(
				`${file}: vague link text "${vagueLabel[0]}"; name the page or source it opens`,
			)
		}
		const sourceHeadings =
			prose.match(/^#{2,3}\s+(?:Sources|References)\b.*$/gim) ?? []
		if (sourceHeadings.length > 1) {
			errors.push(
				`${file}: ${sourceHeadings.length} source headings ("${sourceHeadings[0].trim()}"); keep one list of sources`,
			)
		}
		if (/^Santa Cruz County Septic Experts$/m.test(prose)) {
			errors.push(
				`${file}: stray "Santa Cruz County Septic Experts" label left over from WordPress; remove it`,
			)
		}

		const fakePhones =
			source.match(
				/tel:\+?(?:1(?:800|831|833)555\d{4}|11234567890|1234567890|18315556677|19876543210)/gi,
			) ?? []
		for (const phone of fakePhones) {
			errors.push(`${file}: fake phone link "${phone}"; use tel:+18312254344`)
		}

		// Business-hours only: no 24/7, emergency-line, or urgent-heading claims.
		if (/emergency line/i.test(source)) {
			errors.push(
				`${file}: claims an "emergency line"; Wade's does not offer 24/7 or after-hours dispatch`,
			)
		}
		if (/24\/7/i.test(source) && !/do not offer 24\/7/i.test(source)) {
			errors.push(
				`${file}: claims 24/7 availability; use business hours (Mon to Fri 9:00am to 5:00pm) or explicit "do not offer 24/7"`,
			)
		}
		if (/\bNeed Help Now\b/i.test(source)) {
			errors.push(
				`${file}: "Need Help Now" heading; use non-emergency wording such as "Ready for a Free Quote?"`,
			)
		}
		if (/\bCall Us Now\b/i.test(source)) {
			errors.push(
				`${file}: "Call Us Now" CTA; use "Call 831.225.4344" without urgency wording`,
			)
		}
		if (/\bSatisfaction guaranteed\b/i.test(source)) {
			errors.push(`${file}: banned phrase "Satisfaction guaranteed"`)
		}
		if (/\bSince 2005\b/i.test(source)) {
			errors.push(`${file}: banned phrase "Since 2005"`)
		}
		if (/\bFast response\b/i.test(source)) {
			errors.push(`${file}: banned phrase "Fast response"`)
		}
		if (/\bmaster plumbers?\b/i.test(source)) {
			errors.push(
				`${file}: banned phrase "master plumber"; California CSLB does not use that title`,
			)
		}
		if (/^#{1,3}\s+.*\bEffortless\b/im.test(prose)) {
			errors.push(
				`${file}: spammy "Effortless" heading; use the service noun and county name`,
			)
		}
		if (/^#{1,3}\s+Act Now\b/im.test(prose)) {
			errors.push(
				`${file}: "Act Now" heading; use non-emergency wording such as "Ready for a Free Quote?"`,
			)
		}
		if (/nearby Santa Clara County communities/i.test(source)) {
			errors.push(
				`${file}: stale coverage phrase "nearby Santa Clara County communities"; use Santa Cruz County plus selected Los Gatos, Saratoga, and Las Lomas addresses`,
			)
		}
		if (/\bDid you know\?/i.test(source)) {
			errors.push(
				`${file}: "Did you know?" filler; state the cited fact directly`,
			)
		}

		if (collection === "posts") {
			const slug = path.basename(file, ".md")
			const septicNamed =
				/septic|drainfield|drain-field|leach-field|leach field|perc-test|owts/i.test(
					`${slug} ${title}`,
				)
			if (
				septicNamed &&
				!/does not pump|do not pump|does not empty tanks|does not empty the tank|does not offer septic tank pumping/i.test(
					source,
				)
			) {
				errors.push(
					`${file}: septic-named post must say Wade's does not pump tanks (or does not empty tanks)`,
				)
			}

			const titleKey = title
				.replaceAll("&", "and")
				.replace(/\s+/g, " ")
				.trim()
				.toLowerCase()
			if (titleKey) {
				const previousTitle = postTitleFiles.get(titleKey)
				if (previousTitle) {
					errors.push(
						`${file}: duplicate post title "${title}" also in ${previousTitle}`,
					)
				} else {
					postTitleFiles.set(titleKey, file)
				}
			}

			const descriptionKey = String(data.description ?? "")
				.replace(/\s+/g, " ")
				.trim()
				.toLowerCase()
			if (descriptionKey) {
				const previousDescription = postDescriptionFiles.get(descriptionKey)
				if (previousDescription) {
					errors.push(
						`${file}: duplicate post description also in ${previousDescription}`,
					)
				} else {
					postDescriptionFiles.set(descriptionKey, file)
				}
			}
		}

		if (
			/Updated (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/.test(
				source,
			)
		) {
			errors.push(
				`${file}: "Updated Month Year" filler copy; use frontmatter updated: YYYY-MM-DD and real body prose`,
			)
		}

		if (
			/Competitor gap:|Competitor gap|redwoodpipeanddrain\.com|plumbtreeplumbing\.com/i.test(
				source,
			)
		) {
			errors.push(
				`${file}: competitor-gap research notes or outbound competitor links must not ship in published content`,
			)
		}

		// Campaign briefs ("landing page for…", "built to qualify serious calls")
		// leaked into hero leads, closing CTAs, meta descriptions and site search.
		// Visitor copy describes the service, not the page or the lead funnel.
		const visibleCopy = [
			data.title,
			data.description,
			data.eyebrow,
			plainText(body),
		]
			.filter(Boolean)
			.join(" ")
		const internalNote = visibleCopy.match(
			/\blanding page\b|\bcall-first\b[^.]*?\bpage\b|\bbuilt to qualify\b|\bqualify serious\b|\bhigh-value (?:projects?|calls?|leads?)\b|\bhigh-value\b[^.]*?\bpage\b/i,
		)
		if (internalNote) {
			errors.push(
				`${file}: internal campaign wording "${internalNote[0]}" in visitor copy; describe the service instead of the page`,
			)
		}

		if (
			/\/(?:lp\/)?(?:engineered-septic-systems|failed-septic-repair|emergency-plumber|plumbing-repair-services|water-main-sewer-line-repair)-santa-cruz-county/i.test(
				source,
			) ||
			/\/(?:lp\/)?septic-replacement-santa-cruz(?![\w-])/i.test(source)
		) {
			errors.push(
				`${file}: links to a retired campaign LP; point to /service-offerings/... instead`,
			)
		}

		if (/water-heater-replacment/.test(source)) {
			errors.push(
				`${file}: typo slug water-heater-replacment; use water-heater-replacement`,
			)
		}
	}
}

console.log(
	`Validated ${count} markdown files across ${COLLECTIONS.join(", ")}`,
)
if (warnings.length) {
	console.log(`Warnings (${warnings.length}):`)
	for (const warning of warnings.slice(0, 50)) console.log(`  - ${warning}`)
	if (warnings.length > 50) console.log(`  … ${warnings.length - 50} more`)
}

if (errors.length) {
	console.error(`Errors (${errors.length}):`)
	for (const error of errors) console.error(`  - ${error}`)
	process.exit(1)
}

console.log("Content validation passed")
