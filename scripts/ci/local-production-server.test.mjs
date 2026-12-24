import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { createServer } from "node:http"
import test from "node:test"
import { setTimeout as delay } from "node:timers/promises"

import {
	isWindows,
	killProcessTree,
	pickFreePort,
	resolveNextBin,
	resolveTsxCli,
	waitForHttp,
} from "./local-production-server.mjs"

test("resolves Next.js and tsx binaries from the local install", () => {
	assert.match(resolveNextBin(), /next[/\\]dist[/\\]bin[/\\]next$/)
	assert.match(resolveTsxCli(), /tsx/)
})

test("pickFreePort returns a listen-able 127.0.0.1 port", async () => {
	const port = await pickFreePort()
	assert.ok(port > 0 && port < 65536)
	await new Promise((resolve, reject) => {
		const server = createServer()
		server.once("error", reject)
		server.listen(port, "127.0.0.1", () => {
			server.close((error) => (error ? reject(error) : resolve()))
		})
	})
})

test("killProcessTree stops a child HTTP server", async () => {
	const port = await pickFreePort()
	const child = spawn(
		process.execPath,
		[
			"-e",
			`require("node:http").createServer((req, res) => res.end("ok")).listen(${port}, "127.0.0.1")`,
		],
		{
			stdio: "ignore",
			detached: !isWindows(),
			windowsHide: true,
		},
	)
	assert.ok(child.pid)
	await waitForHttp(`http://127.0.0.1:${port}`, child, 10_000)
	await killProcessTree(child.pid)
	await delay(500)
	let unreachable = false
	try {
		await fetch(`http://127.0.0.1:${port}`, {
			signal: AbortSignal.timeout(1000),
		})
	} catch {
		unreachable = true
	}
	assert.equal(unreachable, true)
})
