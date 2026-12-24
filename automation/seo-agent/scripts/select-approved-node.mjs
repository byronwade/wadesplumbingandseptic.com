import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const nodeName = process.platform === "win32" ? "node.exe" : "node";
const npmCliRel = ["node_modules", "npm", "bin", "npm-cli.js"];

function nodeBin(dir) {
	return join(dir, nodeName);
}

function walkUp(start, steps) {
	const dirs = [];
	let dir = start;
	for (let i = 0; i < steps; i += 1) {
		dirs.push(dir);
		const parent = dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}
	return dirs;
}

function candidateDirs() {
	const dirs = [];
	if (process.env.EVE_NODE24_BIN) dirs.push(process.env.EVE_NODE24_BIN);
	for (const start of [
		process.env.RUNNER_TEMP,
		process.env.GITHUB_WORKSPACE,
	].filter(Boolean)) {
		for (const root of walkUp(start, 6)) {
			dirs.push(join(root, "externals", "node24", "bin"));
		}
	}
	dirs.push(
		"/home/bcw19/actions-runner-wades/externals/node24/bin",
		join(homedir(), "actions-runner-wades", "externals", "node24", "bin"),
		join(homedir(), "actions-runner", "externals", "node24", "bin"),
	);
	return dirs;
}

function resolveNpmCli(nodeDir) {
	const candidates = [
		join(nodeDir, ...npmCliRel),
		join(dirname(nodeDir), "lib", ...npmCliRel),
		join(dirname(nodeDir), ...npmCliRel),
	];
	return candidates.find((candidate) => existsSync(candidate));
}

const githubPath = process.env.GITHUB_PATH;
if (!githubPath) {
	throw new Error(
		"GITHUB_PATH is required to select the approved Node runtime.",
	);
}

const nodeDir = candidateDirs().find((dir) => existsSync(nodeBin(dir)));
if (!nodeDir) {
	throw new Error(
		"Approved Node 24 runtime was not found under the runner externals directory.",
	);
}

appendFileSync(githubPath, `${nodeDir}\n`, "utf8");
const nodePath = nodeBin(nodeDir);
const nodeVersion = execFileSync(nodePath, ["--version"], {
	encoding: "utf8",
}).trim();
const npmCli = resolveNpmCli(nodeDir);
const npmVersion = npmCli
	? execFileSync(nodePath, [npmCli, "--version"], { encoding: "utf8" }).trim()
	: "unavailable";

console.log(
	JSON.stringify({
		node_dir: nodeDir,
		node_version: nodeVersion,
		npm_version: npmVersion,
	}),
);
