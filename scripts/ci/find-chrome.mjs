#!/usr/bin/env node
import { spawnSync } from "node:child_process"
import { existsSync, statSync } from "node:fs"
import { delimiter, join } from "node:path"

function isFile(path) {
	try {
		return existsSync(path) && statSync(path).isFile()
	} catch {
		return false
	}
}

function pathEntries() {
	return (process.env.PATH || "").split(delimiter).filter(Boolean)
}

export function findChromePath() {
	const exeNames =
		process.platform === "win32"
			? ["chrome.exe", "msedge.exe", "chromium.exe"]
			: [
					"google-chrome",
					"google-chrome-stable",
					"chromium-browser",
					"chromium",
					"microsoft-edge",
				]
	const files = []
	if (process.env.CHROME_PATH) files.push(process.env.CHROME_PATH)
	if (process.platform === "win32") {
		const programFiles = process.env.ProgramFiles
		const programFilesX86 = process.env["ProgramFiles(x86)"]
		const localAppData = process.env.LOCALAPPDATA
		files.push(
			programFiles &&
				join(programFiles, "Google", "Chrome", "Application", "chrome.exe"),
			programFilesX86 &&
				join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"),
			localAppData &&
				join(localAppData, "Google", "Chrome", "Application", "chrome.exe"),
			programFiles &&
				join(programFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
			programFilesX86 &&
				join(programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
			localAppData &&
				join(localAppData, "Microsoft", "Edge", "Application", "msedge.exe"),
		)
	} else {
		files.push(
			"/usr/bin/google-chrome",
			"/usr/bin/google-chrome-stable",
			"/usr/bin/chromium",
			"/usr/bin/chromium-browser",
			"/snap/bin/chromium",
			"/usr/bin/microsoft-edge",
			"/usr/bin/microsoft-edge-stable",
		)
	}
	for (const dir of pathEntries()) {
		for (const name of exeNames) {
			files.push(join(dir, name))
		}
	}
	return files.filter(Boolean).find(isFile) ?? null
}

export function ensureChromePath() {
	const existing = findChromePath()
	if (existing) {
		console.log(`Chrome/Chromium already available: ${existing}`)
		return existing
	}
	if (process.platform !== "linux") {
		throw new Error(
			"No Chrome/Chromium found. Install Chrome (or Edge on Windows) and retry.",
		)
	}
	const aptGet = ["/usr/bin/apt-get", "/bin/apt-get"].find(isFile)
	if (!aptGet) {
		throw new Error("No Chrome/Chromium found and apt-get unavailable")
	}
	console.log("Installing chromium via apt-get")
	spawnSync("sudo", [aptGet, "update"], { stdio: "inherit" })
	for (const pkg of ["chromium-browser", "chromium"]) {
		spawnSync(
			"sudo",
			[aptGet, "install", "-y", "--no-install-recommends", pkg],
			{ stdio: "inherit" },
		)
		const installed = findChromePath()
		if (installed) {
			console.log(`Chrome/Chromium available: ${installed}`)
			return installed
		}
	}
	throw new Error("Chromium install did not produce a browser binary")
}
