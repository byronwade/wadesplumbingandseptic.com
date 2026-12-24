#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { createServer } from "node:net"
import { dirname, join } from "node:path"
import { setTimeout as delay } from "node:timers/promises"

const require = createRequire(import.meta.url)

export function isWindows() {
	return process.platform === "win32"
}

export function resolveNpmCli() {
	const execDir = dirname(process.execPath)
	const candidates = [
		process.env.npm_execpath,
		join(execDir, "node_modules", "npm", "bin", "npm-cli.js"),
		join(execDir, "lib", "node_modules", "npm", "bin", "npm-cli.js"),
		join(execDir, "..", "lib", "node_modules", "npm", "bin", "npm-cli.js"),
	].filter(Boolean)
	return candidates.find((candidate) => existsSync(candidate)) ?? null
}

export function resolveTsxCli() {
	try {
		return require.resolve("tsx/cli")
	} catch {
		const candidate = join(
			process.cwd(),
			"node_modules",
			"tsx",
			"dist",
			"cli.mjs",
		)
		if (existsSync(candidate)) return candidate
		throw new Error("tsx is unavailable; run npm ci in the repo root")
	}
}

export function resolveNextBin() {
	try {
		return require.resolve("next/dist/bin/next")
	} catch {
		const candidate = join(
			process.cwd(),
			"node_modules",
			"next",
			"dist",
			"bin",
			"next",
		)
		if (existsSync(candidate)) return candidate
		throw new Error("next binary is unavailable; run npm ci in the repo root")
	}
}

export function pickFreePort(host = "127.0.0.1") {
	return new Promise((resolve, reject) => {
		const server = createServer()
		server.unref()
		server.once("error", reject)
		server.listen(0, host, () => {
			const address = server.address()
			const port = typeof address === "object" && address ? address.port : 0
			server.close((error) => {
				if (error) reject(error)
				else resolve(port)
			})
		})
	})
}

function linuxChildPids(pid) {
	try {
		const text = readFileSync(
			`/proc/${pid}/task/${pid}/children`,
			"utf8",
		).trim()
		if (!text) return []
		return text
			.split(/\s+/)
			.map(Number)
			.filter((child) => Number.isInteger(child) && child > 0)
	} catch {
		return []
	}
}

export function killProcessTreeSync(pid, seen = new Set()) {
	if (pid == null || seen.has(pid)) return
	seen.add(pid)
	if (isWindows()) {
		spawnSync("taskkill", ["/pid", String(pid), "/T", "/F"], {
			stdio: "ignore",
			windowsHide: true,
		})
		return
	}
	for (const child of linuxChildPids(pid)) killProcessTreeSync(child, seen)
	try {
		process.kill(pid, "SIGKILL")
	} catch {
		// already gone
	}
}

export async function killProcessTree(pid) {
	killProcessTreeSync(pid)
}

export function installServerShutdown(getPid) {
	const stop = () => killProcessTreeSync(getPid())
	process.once("SIGINT", () => {
		stop()
		process.exit(130)
	})
	process.once("SIGTERM", () => {
		stop()
		process.exit(143)
	})
	process.on("exit", stop)
	return stop
}

export async function waitForHttp(url, child, timeoutMs = 45_000) {
	const deadline = Date.now() + timeoutMs
	while (Date.now() < deadline) {
		if (child.exitCode != null || child.signalCode) {
			throw new Error(
				`server process died (exit ${child.exitCode ?? child.signalCode})`,
			)
		}
		try {
			const response = await fetch(url, {
				redirect: "manual",
				signal: AbortSignal.timeout(2000),
			})
			if (response.status > 0) return
		} catch {
			// not listening yet
		}
		await delay(1000)
	}
	throw new Error(`server failed to start at ${url}`)
}

export async function startProductionServer({
	host = "127.0.0.1",
	port,
	readyTimeoutMs = 45_000,
} = {}) {
	const listenPort = port ?? (await pickFreePort(host))
	const nextBin = resolveNextBin()
	const child = spawn(
		process.execPath,
		[nextBin, "start", "-H", host, "-p", String(listenPort)],
		{
			cwd: process.cwd(),
			env: {
				...process.env,
				PORT: String(listenPort),
				HOSTNAME: host,
			},
			stdio: "inherit",
			// Stay in the job process group so GitHub Actions cancellation
			// (SIGTERM/SIGKILL of the step) also stops next start and workers.
			detached: false,
			windowsHide: true,
		},
	)
	if (child.pid == null) {
		throw new Error("failed to spawn Next.js production server")
	}
	const url = `http://${host}:${listenPort}`
	try {
		await waitForHttp(url, child, readyTimeoutMs)
	} catch (error) {
		await killProcessTree(child.pid)
		throw error
	}
	return { child, host, port: listenPort, url, pid: child.pid }
}

export function runNpmScript(scriptName, { env = process.env } = {}) {
	const npmCli = resolveNpmCli()
	if (npmCli) {
		return spawnSync(process.execPath, [npmCli, "run", scriptName], {
			cwd: process.cwd(),
			env,
			stdio: "inherit",
		})
	}
	return spawnSync("npm", ["run", scriptName], {
		cwd: process.cwd(),
		env,
		stdio: "inherit",
		shell: true,
		windowsHide: true,
	})
}

export function runNpmExec(args, { env = process.env, encoding } = {}) {
	const npmCli = resolveNpmCli()
	const spawnArgs = npmCli
		? [process.execPath, [npmCli, "exec", "--yes", "--", ...args]]
		: ["npm", ["exec", "--yes", "--", ...args]]
	return spawnSync(spawnArgs[0], spawnArgs[1], {
		cwd: process.cwd(),
		env,
		stdio: encoding ? "pipe" : "inherit",
		encoding,
		shell: !npmCli,
		windowsHide: true,
		maxBuffer: encoding ? 20 * 1024 * 1024 : undefined,
	})
}

export function runTsxScript(scriptPath, { env = process.env } = {}) {
	return spawnSync(process.execPath, [resolveTsxCli(), scriptPath], {
		cwd: process.cwd(),
		env,
		stdio: "inherit",
		windowsHide: true,
	})
}
