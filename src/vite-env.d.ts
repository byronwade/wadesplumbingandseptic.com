/// <reference types="vite/client" />

import "@tanstack/react-start"

declare module "*.wasm" {
	const wasm: WebAssembly.Module
	export default wasm
}
