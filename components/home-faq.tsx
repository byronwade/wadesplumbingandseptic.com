import { cn } from "@/lib/utils"

/**
 * Server-rendered FAQ. Radix accordion was a client island on the homepage
 * and pulled hydration into the LCP critical path under Lantern Slow 4G.
 * Classes live in globals.css so FAQ items do not repeat 200-character
 * Tailwind strings in HTML and the RSC payload.
 */
export function HomeFaq({
	faqs,
	className,
}: {
	faqs: Array<{ question: string; answer: string }>
	className?: string
}) {
	return (
		<div className={cn("faq-list", className)}>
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
