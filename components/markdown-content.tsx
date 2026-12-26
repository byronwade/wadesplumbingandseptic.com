import type { Route } from "next"
import Link from "next/link"
import ReactMarkdown, {
	defaultUrlTransform,
	type ExtraProps,
} from "react-markdown"
import remarkGfm from "remark-gfm"

import { LocalImage } from "@/components/local-image"
import {
	EmailAddress,
	ProtectedContactLink,
} from "@/components/protected-contact"
import { canonicalTelHref } from "@/lib/contact"
import { headingAnchor } from "@/lib/heading-anchors"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"
import { nativePhotoSize, resolveVerifiedPhoto } from "@/lib/verified-photos"

function MarkdownImage({ src, alt }: { src?: string; alt?: string }) {
	if (!src) return null

	const isLocal = src.startsWith("/")

	if (!isLocal) {
		return (
			<a
				className="text-primary my-6 inline-flex font-semibold underline-offset-4 hover:underline"
				href={src}
				rel="noreferrer"
				target="_blank"
			>
				{alt || "View image"}
			</a>
		)
	}

	const photo = resolveVerifiedPhoto(src, { role: "detail" })
	const size = nativePhotoSize(photo)
	const width = size?.width ?? 1600
	const height = size?.height ?? 900
	const contain = Boolean(size && size.width < 640)

	return (
		// Markdown images can occur inside paragraphs, links, and emphasis.
		// Keep the wrapper phrasing content so HTML parsing preserves the tree.
		<span
			className="bg-muted my-8 block overflow-hidden rounded-lg"
			style={contain ? { maxWidth: width } : undefined}
		>
			<LocalImage
				alt={alt?.trim() || "Wade's Plumbing & Septic project photo"}
				className={
					contain
						? "h-auto w-full object-contain"
						: "h-auto w-full object-cover"
				}
				height={height}
				preferNarrow
				src={photo}
				width={width}
			/>
		</span>
	)
}

/**
 * react-markdown passes its syntax tree `node` to every custom renderer. Spread
 * onto a DOM element it serializes as node="[object Object]".
 */
function withoutNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
	const rest = { ...props }
	delete rest.node
	return rest
}

function MarkdownLink({
	href = "",
	children,
	...rest
}: React.ComponentProps<"a"> & ExtraProps) {
	const props = withoutNode(rest)
	if (href.startsWith("/")) {
		return (
			<Link prefetch={false} href={href as Route} {...props}>
				{children}
			</Link>
		)
	}

	// Native contact links use the shared business destinations.
	if (href.startsWith("tel:")) {
		return (
			<ProtectedContactLink kind="phone" {...props}>
				{children}
			</ProtectedContactLink>
		)
	}

	if (href.startsWith("mailto:")) {
		return (
			<ProtectedContactLink
				kind="email"
				{...props}
				className={cn("tap-link", props.className)}
			>
				{children === siteConfig.email ? <EmailAddress /> : children}
			</ProtectedContactLink>
		)
	}

	return (
		<a href={href} rel="noreferrer" target="_blank" {...props}>
			{children}
		</a>
	)
}

function markdownUrlTransform(url: string) {
	return canonicalTelHref(url) ?? defaultUrlTransform(url)
}

/**
 * One line of markdown (a list item, a label) rendered as phrasing content:
 * links stay links, emphasis stays emphasis, and no block wrapper is added.
 */
export function MarkdownInline({ content }: { content: string }) {
	return (
		<ReactMarkdown
			allowedElements={["a", "strong", "em", "code"]}
			components={{ a: MarkdownLink }}
			unwrapDisallowed
			urlTransform={markdownUrlTransform}
		>
			{content}
		</ReactMarkdown>
	)
}

type HastNode = NonNullable<ExtraProps["node"]>

function textOf(node: HastNode | HastNode["children"][number]): string {
	if (node.type === "text") return node.value
	return "children" in node ? node.children.map(textOf).join("") : ""
}

/** "Table: Feature, Water Filter, Water Softener", from the header cells. */
function tableLabel(table: HastNode | undefined) {
	const headers: string[] = []
	const collect = (node: HastNode) => {
		for (const child of node.children) {
			if (child.type !== "element") continue
			if (child.tagName !== "th") collect(child)
			else if (textOf(child).trim()) headers.push(textOf(child).trim())
		}
	}
	if (table) collect(table)
	return headers.length ? `Table: ${headers.join(", ")}` : "Table"
}

/*
 * The measure comes from .prose (--measure, ~75 characters a line). It used to
 * carry max-w-none, so body copy ran the full width of the article column -
 * around 95 characters a line on desktop.
 */
export function MarkdownContent({
	className,
	content,
	/** Pages that already render an H1 in ContentHero should demote markdown #. */
	demoteH1 = false,
	/** Give section headings fragment ids so an article guide can link to them. */
	anchorHeadings = false,
}: {
	className?: string
	content: string
	demoteH1?: boolean
	anchorHeadings?: boolean
}) {
	return (
		<div className={cn("prose", className)}>
			<ReactMarkdown
				remarkPlugins={[remarkGfm]}
				urlTransform={markdownUrlTransform}
				components={{
					a: MarkdownLink,
					img: ({ src, alt }) => (
						<MarkdownImage
							alt={alt}
							src={typeof src === "string" ? src : undefined}
						/>
					),
					...(demoteH1
						? {
								h1: ({ children, node, ...props }) => (
									<h2
										id={
											anchorHeadings && node
												? headingAnchor(textOf(node))
												: undefined
										}
										{...props}
									>
										{children}
									</h2>
								),
							}
						: {}),
					...(anchorHeadings
						? {
								h2: ({ children, node, ...props }) => (
									<h2
										id={node ? headingAnchor(textOf(node)) : undefined}
										{...props}
									>
										{children}
									</h2>
								),
							}
						: {}),
					// Wide tables scroll inside their own box instead of pushing the
					// page sideways on narrow screens. The box is a named tab stop so
					// keyboard users can scroll it with the arrow keys in every browser.
					table: ({ children, node, ...props }) => (
						<div
							aria-label={tableLabel(node)}
							className="table-scroll"
							role="region"
							tabIndex={0}
						>
							<table {...props}>{children}</table>
						</div>
					),
				}}
			>
				{content}
			</ReactMarkdown>
		</div>
	)
}
