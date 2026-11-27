# Draw App

Draw App is a full-stack TypeScript starter with a Next.js web app, HTTP and
WebSocket backends, shared UI components, and a Turborepo workspace.

## Create a project

```sh
npm create draw@latest my-app
cd my-app
npm run dev
```

The initializer creates the project and installs dependencies. Omit the
directory name to enter it interactively, or pass `-- --skip-install` to install
dependencies later:

```sh
npm create draw@latest
npm create draw@latest my-app -- --skip-install
```

## Develop this repository

This repository uses pnpm:

```sh
pnpm install
pnpm dev
```

The web app runs at http://localhost:3000. Run `pnpm build`, `pnpm lint`, or
`pnpm check-types` from the root to run the corresponding Turborepo task.
