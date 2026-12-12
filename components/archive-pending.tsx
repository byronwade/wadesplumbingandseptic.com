/**
 * PPR fallback for ranked archives. The completed archive HTML is streamed
 * into a hidden slot; a full-card shell would duplicate that grid in the
 * document and miss the HTML-weight budget. GuideDirectory on the same page
 * already lists every guide link.
 */
export function ArchivePending({
	label,
	count,
	noun,
}: {
	label: string
	count: number
	noun: { singular: string; plural: string }
}) {
	const word = count === 1 ? noun.singular : noun.plural
	return (
		<section aria-busy="true" className="container-shell section-y">
			<div className="border-border mb-[var(--space-block)] border-b pb-6">
				<div className="section-head">
					<p className="spec-label">
						{count} {word}
					</p>
					<h2 className="type-title">{label}</h2>
				</div>
			</div>
		</section>
	)
}
