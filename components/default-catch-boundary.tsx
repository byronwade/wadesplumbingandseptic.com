"use client"

import type { ErrorComponentProps } from "@tanstack/react-router"
import { useEffect } from "react"

import { ArrowLeft, RotateCcw } from "@/components/icons"
import { Link } from "@/components/app-link"
import { buttonVariants } from "@/components/ui/button-variants"
import { cn } from "@/lib/utils"

export function DefaultCatchBoundary({ error, reset }: ErrorComponentProps) {
	useEffect(() => {
		console.error(error)
	}, [error])

	return (
		<main className="surface-hero" id="main-content">
			<div className="container-shell grid min-h-[60vh] place-items-center py-[var(--space-section-y)]">
				<div className="section-head max-w-xl text-center" role="alert">
					<p className="spec-label spec-label-center">Something went wrong</p>
					<h1 className="type-headline text-on-dark">
						We hit an unexpected error.
					</h1>
					<p className="type-lead text-on-dark-muted">
						Try again, or head home and keep browsing. If this keeps happening,
						give us a call and we will help.
					</p>
					<div className="flex flex-col justify-center gap-3 pt-3 sm:flex-row">
						<button
							className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
							onClick={reset}
							type="button"
						>
							<RotateCcw aria-hidden="true" />
							Try again
						</button>
						<Link
							prefetch={false}
							className={cn(
								buttonVariants({ variant: "inverse", size: "lg" }),
								"w-full sm:w-auto",
							)}
							href="/"
						>
							<ArrowLeft aria-hidden="true" />
							Back home
						</Link>
					</div>
				</div>
			</div>
		</main>
	)
}
