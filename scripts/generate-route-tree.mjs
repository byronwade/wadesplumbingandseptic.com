#!/usr/bin/env node
import { Generator, getConfig } from "@tanstack/router-generator"

const config = getConfig(
	{
		routesDirectory: "./src/routes",
		generatedRouteTree: "./src/routeTree.gen.ts",
		quoteStyle: "double",
		disableLogging: true,
		autoCodeSplitting: true,
	},
	process.cwd(),
)

const generator = new Generator({
	config,
	root: process.cwd(),
	writeRouteFiles: false,
})

await generator.run()
