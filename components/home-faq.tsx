/**
 * Server-rendered FAQ. Radix accordion was a client island on the homepage
 * and pulled hydration into the LCP critical path under Lantern Slow 4G.
 * Classes live in globals.css so 60+ items do not repeat 200-character
 * Tailwind strings in HTML and the RSC payload.
 */
export function HomeFaq({
	faqs,
}: {
	faqs: Array<{ question: string; answer: string }>
}) {
	return (
		<div className="faq-list">
			{faqs.map((faq) => (
				<details className="faq-item" key={faq.question}>
					<summary className="faq-summary">
						<span className="faq-q">
							{faq.question}
							<span aria-hidden="true" className="faq-plus">
								+
							</span>
						</span>
					</summary>
					<p className="faq-a">{faq.answer}</p>
				</details>
			))}
		</div>
	)
}
