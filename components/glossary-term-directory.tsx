"use client"

import type { Route } from "next"
import Link from "next/link"
import { useId, useMemo, useState } from "react"

import { Search } from "@/components/icons"
import { glossaryTermPath, groupTermsByLetter } from "@/lib/glossary/paths"
import type { GlossaryTerm, GlossaryTopic } from "@/lib/glossary/types"

export function GlossaryTermDirectory({
	topic,
	terms,
	title,
}: {
	topic: GlossaryTopic
	terms: GlossaryTerm[]
	title: string
}) {
	const searchId = useId()
	const [query, setQuery] = useState("")
	const needle = query.trim().toLowerCase()

	const filtered = useMemo(() => {
		if (!needle) return terms
		return terms.filter((term) => {
			const aka = term.alsoKnownAs?.join(" ") ?? ""
			return `${term.term} ${aka} ${term.shortDefinition}`
				.toLowerCase()
				.includes(needle)
		})
	}, [needle, terms])

	const groups = useMemo(() => groupTermsByLetter(filtered), [filtered])
	const letters = groups.map(([letter]) => letter)

	return (
		<div className="space-y-[var(--space-block)]">
			<div className="lookup-well mx-auto max-w-xl">
				<label className="spec-label" htmlFor={searchId}>
					Find a term
				</label>
				<div className="relative mt-3">
					<Search
						aria-hidden="true"
						className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
					/>
					<input
						autoComplete="off"
						className="field-input w-full pl-10"
						id={searchId}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Search this glossary"
						type="search"
						value={query}
					/>
				</div>
				<p className="text-muted-foreground mt-2 text-sm">
					{filtered.length === terms.length
						? `${terms.length} terms, A to Z`
						: `${filtered.length} of ${terms.length} terms`}
				</p>
			</div>

			{letters.length ? (
				<nav aria-label={`${title} A to Z`} className="az-rail">
					{letters.map((letter) => (
						<a className="az-chip" href={`#letter-${letter}`} key={letter}>
							{letter}
						</a>
					))}
				</nav>
			) : null}

			{groups.length ? (
				groups.map(([letter, letterTerms]) => (
					<section
						aria-labelledby={`letter-${letter}-heading`}
						className="reveal"
						id={`letter-${letter}`}
						key={letter}
					>
						<h2
							className="type-title border-border mb-6 border-b pb-3"
							id={`letter-${letter}-heading`}
						>
							{letter}
						</h2>
						<ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
							{letterTerms.map((term) => (
								<li key={term.slug}>
									<Link
										className="term-link h-full w-full flex-col items-start gap-1 py-3"
										href={glossaryTermPath(topic, term.slug) as Route}
										prefetch={false}
									>
										<span className="type-card-title">{term.term}</span>
										<span className="text-muted-foreground text-sm font-normal">
											{term.shortDefinition}
										</span>
									</Link>
								</li>
							))}
						</ul>
					</section>
				))
			) : (
				<p className="text-muted-foreground py-12 text-center text-sm font-semibold">
					No terms match that filter.
				</p>
			)}
		</div>
	)
}
