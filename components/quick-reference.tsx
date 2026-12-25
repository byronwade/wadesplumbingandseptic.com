import type { QuickReferenceBlock } from "@/lib/quick-reference"

export function QuickReference({
	block,
	headingLevel = "h2",
}: {
	block: QuickReferenceBlock
	headingLevel?: "h2" | "h3"
}) {
	const Heading = headingLevel
	const headingClass =
		headingLevel === "h3" ? "type-title text-lg" : "spec-label"

	return (
		<section
			aria-labelledby={`${block.id}-heading`}
			className="surface-paper border-border border-b"
		>
			<div className="container-shell py-8 sm:py-10">
				<Heading className={headingClass} id={`${block.id}-heading`}>
					{block.heading}
				</Heading>
				<p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed">
					{block.intro}
				</p>
				<dl className="fact-sheet mt-6">
					{block.rows.map((row) => (
						<div key={row.term}>
							<dt>{row.term}</dt>
							<dd>{row.detail}</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	)
}

export function QuickReferenceStack({
	blocks,
	heading,
	intro,
}: {
	blocks: readonly QuickReferenceBlock[]
	heading: string
	intro: string
}) {
	return (
		<section
			aria-labelledby="quick-reference-heading"
			className="surface-paper border-border border-b"
		>
			<div className="container-shell py-8 sm:py-10">
				<h2 className="spec-label" id="quick-reference-heading">
					{heading}
				</h2>
				<p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed">
					{intro}
				</p>
				<div className="mt-8 flex flex-col gap-10">
					{blocks.map((block) => (
						<div key={block.id}>
							<h3 className="type-title text-lg" id={`${block.id}-heading`}>
								{block.heading}
							</h3>
							<p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-relaxed">
								{block.intro}
							</p>
							<dl className="fact-sheet mt-5">
								{block.rows.map((row) => (
									<div key={row.term}>
										<dt>{row.term}</dt>
										<dd>{row.detail}</dd>
									</div>
								))}
							</dl>
						</div>
					))}
				</div>
			</div>
		</section>
	)
}
