import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const provenanceScript = resolve(
	root,
	"automation/seo-agent/scripts/record-offline-provenance.mjs",
);
const outputRoot = process.env.RUNNER_TEMP;
if (!outputRoot) {
	throw new Error("RUNNER_TEMP is required to write offline CI logs.");
}

const npmCliCandidates = [
	process.env.npm_execpath,
	resolve(dirname(process.execPath), "node_modules/npm/bin/npm-cli.js"),
	resolve(dirname(process.execPath), "lib/node_modules/npm/bin/npm-cli.js"),
	resolve(dirname(process.execPath), "../lib/node_modules/npm/bin/npm-cli.js"),
].filter(Boolean);
const npmCli = npmCliCandidates.find((candidate) => existsSync(candidate));
if (!npmCli) {
	throw new Error(
		"npm CLI entry point is unavailable for offline verification.",
	);
}

const logPath = resolve(outputRoot, "seo-agent-offline.log");
const log = createWriteStream(logPath);
const startedAt = Math.floor(Date.now() / 1000);
const child = spawn(process.execPath, [npmCli, "run", "verify:all"], {
	cwd: root,
	env: process.env,
	stdio: ["ignore", "pipe", "pipe"],
	windowsHide: true,
});

child.stdout?.on("data", (chunk) => {
	process.stdout.write(chunk);
	log.write(chunk);
});
child.stderr?.on("data", (chunk) => {
	process.stderr.write(chunk);
	log.write(chunk);
});

const verificationExit = await new Promise((resolveExit, reject) => {
	child.on("error", reject);
	child.on("close", (code, signal) => {
		if (signal) resolveExit(1);
		else resolveExit(code ?? 1);
	});
});

await new Promise((resolveClose, rejectClose) => {
	log.end((error) => {
		if (error) rejectClose(error);
		else resolveClose();
	});
});

const finishedAt = Math.floor(Date.now() / 1000);
const provenance = spawnSync(
	process.execPath,
	[
		provenanceScript,
		"--verification-command=npm run verify:all",
		`--exit-code=${verificationExit}`,
		`--duration-seconds=${finishedAt - startedAt}`,
	],
	{
		cwd: root,
		env: process.env,
		stdio: "inherit",
		windowsHide: true,
	},
);
if ((provenance.status ?? 1) !== 0 && verificationExit === 0) {
	process.exit(provenance.status ?? 1);
}
process.exit(verificationExit);
