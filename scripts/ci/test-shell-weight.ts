import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"

/*
 * Every page ships whatever the root and route-group layouts import
 * statically. Search (cmdk + Radix Dialog) must stay behind a dynamic
 * import() so it only loads when someone opens it. The contact card must also keep its
 * optional follow-up sheet out of the initial bundle. Icons must come from the
 * generated duotone data, not @phosphor-icons/react, whose modules carry all
 * six weights of every icon. Walks the static import graph from each entry
 * point; dynamic import() calls are not followed.
 */
const root = resolve(__dirname, "../..")
const entries = [
	"app/layout.tsx",
	"app/(home)/layout.tsx",
	"app/(home)/page.tsx",
	"app/(site)/layout.tsx",
	"app/(site)/[...slug]/page.tsx",
	"components/virtual-business-card.tsx",
	"components/contact-lead.tsx",
]
const bannedPackages = [
	"cmdk",
	"next-themes",
	"@radix-ui/react-dialog",
	"@radix-ui/react-slot",
]
const bannedModules = [
	"components/command-menu.tsx",
	"components/ui/command.tsx",
	"components/ui/sheet.tsx",
	"components/ui/button.tsx",
	"components/save-contact-prompt.tsx",
	"components/save-contact-button.tsx",
	"components/quote-hash-focus.tsx",
	"components/site-header-nav.tsx",
	"components/site-header-mobile-menu.tsx",
	"components/quote-form.tsx",
	"components/youtube-lite-embed.tsx",
]

const staticImport =
	/^\s*(?:import|export)\s+(?:type\s+)?(?:[^"'`;]*?\s+from\s+)?["']([^"']+)["']/gm

function resolveLocal(spec: string, fromFile: string) {
	const base = spec.startsWith("@/")
		? join(root, spec.slice(2))
		: resolve(dirname(fromFile), spec)
	for (const candidate of [
		base,
		`${base}.ts`,
		`${base}.tsx`,
		join(base, "index.ts"),
		join(base, "index.tsx"),
	]) {
		if (/\.(ts|tsx)$/.test(candidate) && existsSync(candidate)) return candidate
	}
	return null
}

const seen = new Set<string>()
const packages = new Map<string, string>()
const queue = entries.map((entry) => join(root, entry))

while (queue.length > 0) {
	const file = queue.pop()!
	if (seen.has(file)) continue
	seen.add(file)
	const source = readFileSync(file, "utf8")
	for (const match of source.matchAll(staticImport)) {
		const statement = match[0]
		const spec = match[1]
		// Type-only imports are erased and add no client weight.
		if (/^\s*(?:import|export)\s+type\b/.test(statement)) continue
		if (spec.startsWith(".") || spec.startsWith("@/")) {
			const target = resolveLocal(spec, file)
			if (target) queue.push(target)
			continue
		}
		const name = spec.startsWith("@")
			? spec.split("/").slice(0, 2).join("/")
			: spec.split("/")[0]
		if (!packages.has(name))
			packages.set(name, relative(root, file).replaceAll("\\", "/"))
	}
}

const reached = [...seen].map((file) =>
	relative(root, file).replaceAll("\\", "/"),
)

for (const name of bannedPackages) {
	assert.ok(
		!packages.has(name),
		`"${name}" is statically imported by ${packages.get(name)}, so it loads before interaction. Load it with import() on demand instead.`,
	)
}
assert.ok(
	!packages.has("@phosphor-icons/react"),
	`"@phosphor-icons/react" is imported at runtime by ${packages.get("@phosphor-icons/react")}, which ships all six weights of every icon to every page. Use @/components/icons; add new icons in scripts/generate-icon-data.mjs.`,
)
for (const banned of bannedModules) {
	assert.ok(
		!reached.includes(banned),
		`${banned} is statically reachable from an initial entry point. Keep optional dialogs behind an on-demand import().`,
	)
}
assert.ok(
	reached.includes("components/app-command-shell.tsx"),
	"The root layout must mount AppCommandShell so Ctrl+K and the header search buttons work on every page.",
)
assert.ok(
	reached.includes("components/deferred-header-nav.tsx"),
	"The header must defer the Radix mega-menu so it stays out of the first load.",
)
assert.ok(
	reached.includes("components/header-toolbar.tsx"),
	"The header toolbar (search, call, mobile menu) must stay on every page.",
)
assert.ok(
	reached.includes("components/office-hours-script.tsx"),
	"The root layout must mount the office-hours boot script so open/closed status works without a React island.",
)
assert.ok(
	reached.includes("components/google-analytics.tsx"),
	"The root layout must mount GoogleAnalytics so every page loads GA4.",
)
assert.ok(
	reached.includes("components/problem-finder.tsx"),
	"Homepage symptom links must be a server component in the first-load graph so they stay crawlable without a client island.",
)
assert.doesNotMatch(
	readFileSync(join(root, "components/problem-finder.tsx"), "utf8"),
	/^["']use client["']/,
	"Homepage symptom list must stay a server component. Do not intercept those hrefs in a client onClick.",
)
assert.doesNotMatch(
	readFileSync(join(root, "components/office-status.tsx"), "utf8"),
	/^["']use client["']/,
	"Office hours markup must stay a server component. Live status belongs in the boot script.",
)
assert.match(
	readFileSync(join(root, "components/page-view-tracker.tsx"), "utf8"),
	/^["']use client["']/,
	"Page-view beacons must stay a client effect so Next Link navigations still count.",
)
assert.match(
	readFileSync(join(root, "app/layout.tsx"), "utf8"),
	/rel="preload"[\s\S]*href="\/fonts\/inter-latin\.woff2"[\s\S]*as="font"|href="\/fonts\/inter-latin\.woff2"[\s\S]*as="font"[\s\S]*rel="preload"/,
	"Root layout must preload Inter from /fonts so LCP type is not gated on the CSS file.",
)
assert.doesNotMatch(
	readFileSync(join(root, "components/header-toolbar.tsx"), "utf8"),
	/from ["']@\/components\/icons["']/,
	"Header search and menu must import chrome-icons so the icon barrel stays out of the first-load client chunk.",
)
assert.doesNotMatch(
	readFileSync(join(root, "components/site-header-mobile-nav.tsx"), "utf8"),
	/^["']use client["']/,
	"The phone menu must stay a server popover. Do not hydrate a dialog island for it.",
)
assert.ok(
	reached.includes("components/site-header-mobile-nav.tsx"),
	"The header toolbar must mount the server phone menu on every page.",
)
assert.ok(
	reached.includes("components/chrome-icons.tsx"),
	"First-load chrome must use the slim search/menu icon module.",
)
assert.ok(
	reached.includes("lib/icon-sprite-id.ts"),
	"First-load chrome icons must reference the shared /icons.svg sprite ids.",
)
assert.ok(
	!reached.includes("components/icon-data.ts"),
	"Full icon path data must not be in the first-load graph. Draw marks from /icons.svg.",
)
assert.ok(
	!reached.includes("components/chrome-icon-data.ts"),
	"Chrome icons must use /icons.svg, not inlined path data.",
)
assert.match(
	readFileSync(join(root, "components/json-ld-insert.tsx"), "utf8"),
	/useServerInsertedHTML/,
	"JSON-LD must insert via useServerInsertedHTML so crawlers see a script without a second React child.",
)
assert.match(
	readFileSync(join(root, "components/json-ld-insert.tsx"), "utf8"),
	/FLUSH_WINDOW_MS/,
	"JSON-LD flush keys must expire so a later request or ISR rebuild of the same path can insert again.",
)
assert.match(
	readFileSync(join(root, "lib/icon-sprite-id.ts"), "utf8"),
	/ICON_SPRITE_HREF = "\/icons\.svg\?v=[a-f0-9]+"/,
	"The sprite URL must carry a content hash so immutable cache on /icons.svg can expire when paths change.",
)
assert.ok(
	reached.includes("components/sprite-icon.tsx"),
	"Chrome icons must share the compact sprite-icon helper.",
)
assert.doesNotMatch(
	readFileSync(join(root, "components/sprite-icon.tsx"), "utf8"),
	/xmlns=/,
	"Sprite SVGs must not repeat the SVG namespace attribute on every instance.",
)
assert.match(
	readFileSync(join(root, "components/json-ld.tsx"), "utf8"),
	/stashJsonLd/,
	"Server JsonLd must stash graphs so they are not copied into the RSC payload as client props.",
)
assert.match(
	readFileSync(join(root, "app/layout.tsx"), "utf8"),
	/<SiteJsonLd\s*\/>/,
	"Root layout must mount SiteJsonLd so every page has NAP structured data.",
)
assert.ok(
	reached.includes("components/site-json-ld.tsx"),
	"NAP JSON-LD must stay in the first-load graph.",
)
assert.doesNotMatch(
	readFileSync(join(root, "components/filterable-archive.tsx"), "utf8"),
	/^["']use client["']/,
	"Archive cards must stay a server component so the item list is not serialized as client props.",
)
assert.ok(
	existsSync(join(root, "public/icons.svg")),
	"public/icons.svg is the icon sprite. Run scripts/generate-icon-data.mjs after adding icons.",
)
assert.ok(
	existsSync(join(root, "public/fonts/inter-latin.woff2")),
	"public/fonts/inter-latin.woff2 is the preloaded face. Do not point the preload at a hashed /_next/static/media URL.",
)

const nextImageImporters = [...seen].filter((file) =>
	readFileSync(file, "utf8").includes('from "next/image"'),
)
assert.deepEqual(
	nextImageImporters.map((file) => relative(root, file).replaceAll("\\", "/")),
	[],
	"First-load modules must not import next/image. Local files skip /_next/image, and the next/image runtime still ships as client JS.",
)

console.log(
	`Shell weight passes: ${reached.length} modules reachable from ${entries.length} entry points; search UI, quote form, contact prompt, and unused icon weights stay out of the first load.`,
)
