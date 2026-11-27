#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import {
  access,
  cp,
  mkdir,
  readdir,
  readFile,
  writeFile,
} from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline/promises";
import process from "node:process";

const templateDirectory = fileURLToPath(
  new URL("../template/", import.meta.url),
);

function printUsage() {
  console.log(`Usage: npm create draw@latest [project-directory] [options]

Options:
  --skip-install                  Create files without installing dependencies
  --package-manager <manager>     npm, pnpm, yarn, or bun (default: npm)
  --help                          Show this help message`);
}

function parseArguments(args) {
  let projectDirectory;
  let packageManager = "npm";
  let skipInstall = false;

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (argument === "--help" || argument === "-h") {
      return { help: true };
    }

    if (argument === "--skip-install") {
      skipInstall = true;
      continue;
    }

    if (argument === "--package-manager") {
      packageManager = args[index + 1];
      index += 1;
      continue;
    }

    if (argument.startsWith("--package-manager=")) {
      packageManager = argument.slice("--package-manager=".length);
      continue;
    }

    if (argument.startsWith("-")) {
      throw new Error(`Unknown option: ${argument}`);
    }

    if (projectDirectory) {
      throw new Error("Provide only one project directory.");
    }

    projectDirectory = argument;
  }

  if (!["npm", "pnpm", "yarn", "bun"].includes(packageManager)) {
    throw new Error(`Unsupported package manager: ${packageManager}`);
  }

  return { projectDirectory, packageManager, skipInstall };
}

function toPackageName(projectDirectory) {
  const projectName = basename(resolve(projectDirectory))
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+|[._-]+$/g, "");

  if (!projectName) {
    throw new Error("The project directory must produce a valid package name.");
  }

  return projectName;
}

async function askForProjectDirectory() {
  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    return (
      (await terminal.question("Project directory (draw-app): ")).trim() ||
      "draw-app"
    );
  } finally {
    terminal.close();
  }
}

function runInstall(packageManager, projectDirectory) {
  const isWindows = process.platform === "win32";
  const command = isWindows ? process.env.ComSpec || "cmd.exe" : packageManager;
  const args = isWindows
    ? ["/d", "/s", "/c", `${packageManager} install`]
    : ["install"];
  const result = spawnSync(command, args, {
    cwd: projectDirectory,
    stdio: "inherit",
  });

  if (result.error) {
    throw new Error(
      `Could not run ${packageManager} install: ${result.error.message}`,
    );
  }

  if (result.status !== 0) {
    throw new Error(
      `${packageManager} install failed with exit code ${result.status ?? "unknown"}.`,
    );
  }
}

async function createProject(options) {
  const projectDirectory =
    options.projectDirectory || (await askForProjectDirectory());
  const absoluteProjectDirectory = resolve(process.cwd(), projectDirectory);
  const projectName = toPackageName(absoluteProjectDirectory);

  try {
    await access(absoluteProjectDirectory);
    const existingFiles = await readdir(absoluteProjectDirectory);
    if (existingFiles.length > 0) {
      throw new Error(
        `The target directory is not empty: ${absoluteProjectDirectory}`,
      );
    }
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  await mkdir(absoluteProjectDirectory, { recursive: true });
  await cp(templateDirectory, absoluteProjectDirectory, { recursive: true });

  const packageJsonPath = resolve(absoluteProjectDirectory, "package.json");
  const packageJson = JSON.parse(await readFile(packageJsonPath, "utf8"));
  packageJson.name = projectName;
  await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);

  console.log(`\nCreated ${projectName} in ${absoluteProjectDirectory}`);

  if (options.skipInstall) {
    console.log("Skipping dependency installation.");
  } else {
    runInstall(options.packageManager, absoluteProjectDirectory);
  }

  console.log(
    `\nNext steps:\n  cd ${projectDirectory}\n  ${options.packageManager} run dev`,
  );
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return;
  }

  await createProject(options);
}

main().catch((error) => {
  console.error(`\ncreate-draw: ${error.message}`);
  process.exitCode = 1;
});
