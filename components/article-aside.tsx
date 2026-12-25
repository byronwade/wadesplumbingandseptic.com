import { ContactCta } from "@/components/contact-cta"

/**
 * Desktop rail beside an expert tip: a jump list of the article's sections and
 * a compact call card, so the wide margin next to the body copy does work.
 */
export function ArticleAside({
	headings,
}: {
	headings: Array<{ id: string; text: string }>
}) {
	return (
		<aside className="hidden min-w-0 lg:block">
			<div className="sticky top-[calc(var(--header-h)+2rem)] flex flex-col gap-[var(--space-grid)]">
				{headings.length >= 3 ? (
					<nav aria-label="On this page" className="surface-panel panel-inset">
						<p className="spec-label">On this page</p>
						<ol className="mt-4 grid gap-2.5 text-sm">
							{headings.map((heading) => (
								<li key={heading.id}>
									<a
										className="text-muted-foreground hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-sm leading-snug font-semibold transition-colors outline-none focus-visible:ring-2"
										href={`#${heading.id}`}
									>
										{heading.text}
									</a>
								</li>
							))}
						</ol>
					</nav>
				) : null}
				<ContactCta
					compact
					description="Tell us what you are seeing. We will explain the likely cause and your options before any work begins."
					showCall
					title="Want a pro to look?"
				/>
			</div>
		</aside>
	)
}
