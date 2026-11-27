import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repositoryDirectory = resolve(packageDirectory, "../..");
const templateDirectory = resolve(packageDirectory, "template");

const excludedNames = new Set(["node_modules", ".next", "dist", ".turbo"]);

async function copyDirectory(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (
      excludedNames.has(entry.name) ||
      entry.name.endsWith(".tsbuildinfo") ||
      (source === resolve(repositoryDirectory, "packages") &&
        entry.name === "create-draw")
    ) {
      continue;
    }

    const sourcePath = resolve(source, entry.name);
    const destinationPath = resolve(destination, entry.name);
    if (entry.isDirectory()) {
      await copyDirectory(sourcePath, destinationPath);
    } else if (entry.isFile()) {
      await cp(sourcePath, destinationPath);
    }
  }
}

await rm(templateDirectory, { recursive: true, force: true });
await mkdir(templateDirectory, { recursive: true });

for (const name of ["apps", "packages"]) {
  await copyDirectory(
    resolve(repositoryDirectory, name),
    resolve(templateDirectory, name),
  );
}

for (const name of [".gitignore", "turbo.json", "pnpm-workspace.yaml"]) {
  await cp(
    resolve(repositoryDirectory, name),
    resolve(templateDirectory, name),
  );
}

const rootPackage = JSON.parse(
  await readFile(resolve(repositoryDirectory, "package.json"), "utf8"),
);
delete rootPackage.packageManager;
rootPackage.workspaces = ["apps/*", "packages/*"];
rootPackage.name = "draw-app";
await writeFile(
  resolve(templateDirectory, "package.json"),
  `${JSON.stringify(rootPackage, null, 2)}\n`,
);

async function makeWorkspaceDependenciesNpmCompatible(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (excludedNames.has(entry.name)) {
      continue;
    }

    const entryPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await makeWorkspaceDependenciesNpmCompatible(entryPath);
    } else if (entry.name === "package.json") {
      const packageJson = JSON.parse(await readFile(entryPath, "utf8"));
      for (const dependencyField of [
        "dependencies",
        "devDependencies",
        "optionalDependencies",
      ]) {
        const dependencies = packageJson[dependencyField];
        if (!dependencies) {
          continue;
        }

        for (const [dependency, version] of Object.entries(dependencies)) {
          if (version.startsWith("workspace:")) {
            dependencies[dependency] = "*";
          }
        }
      }

      await writeFile(entryPath, `${JSON.stringify(packageJson, null, 2)}\n`);
    }
  }
}

await makeWorkspaceDependenciesNpmCompatible(templateDirectory);

const readme = `# draw-app

A full-stack TypeScript starter built with Next.js, Express, WebSockets, and Turborepo.

## Getting started

\`\`\`sh
npm install
npm run dev
\`\`\`

The web app runs at http://localhost:3000. You can also use pnpm:

\`\`\`sh
pnpm install
pnpm dev
\`\`\`

## Workspace

- \`apps/web\`: Next.js web app
- \`apps/http-backend\`: HTTP backend
- \`apps/ws-backend\`: WebSocket backend
- \`packages/ui\`: shared React UI components
- \`packages/eslint-config\` and \`packages/typescript-config\`: shared configuration

Run \`npm run build\`, \`npm run lint\`, or \`npm run check-types\` from the root to
run the corresponding task across the workspace.
`;
await writeFile(resolve(templateDirectory, "README.md"), readme);
