import { MarkdownContent } from "@/components/markdown-content"

export function ArticleTranscript({ content }: { content: string }) {
	if (!content.trim()) return null

	return (
		<details className="article-transcript mt-10 px-[min(1.25rem,20px)] py-[min(0.75rem,12px)]">
			<summary className="type-card-title cursor-pointer font-semibold">
				Read the transcript
			</summary>
			<div className="mt-4">
				<MarkdownContent content={content} />
			</div>
		</details>
	)
}
