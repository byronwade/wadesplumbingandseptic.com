"use client"

import { useEffect } from "react"

import { bindGaLeadEvents } from "@/lib/ga-lead-events"

/** One document-level listener for tel, mailto, /review, and quote form submits. */
export function GaLeadListener() {
	useEffect(() => bindGaLeadEvents(), [])
	return null
}
