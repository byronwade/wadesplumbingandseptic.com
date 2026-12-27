import eslint from "@eslint/js"
import { defineConfig, globalIgnores } from "eslint/config"
import reactHooks from "eslint-plugin-react-hooks"
import globals from "globals"
import tseslint from "typescript-eslint"

export default defineConfig([
	eslint.configs.recommended,
	...tseslint.configs.recommended,
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
			},
		},
		plugins: {
			"react-hooks": reactHooks,
		},
		rules: {
			...reactHooks.configs.recommended.rules,
		},
	},
	globalIgnores([
		"dist/**",
		".output/**",
		".wrangler/**",
		"src/routeTree.gen.ts",
		"lib/generated/**",
		"public/maplibre-gl/**",
		"automation/seo-agent/**",
	]),
	{
		files: ["components/ui/map.tsx"],
		rules: {
			"react-hooks/refs": "off",
			"react-hooks/set-state-in-effect": "off",
		},
	},
])
