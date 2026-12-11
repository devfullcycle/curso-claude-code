<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# web — Next.js App Router + shadcn

## Next.js docs location

`next` is hoisted: there is no `web/node_modules/next`. The bundled docs are at the **repo root** `node_modules/next/dist/docs/` — read the relevant guide there before writing Next code.

## Commands

Run from the repo root unless noted.

```bash
npm -w web run dev
npm -w web run build
npm -w web run lint                     # eslint
npx tsc -p web                          # typecheck (no script exists)
cd web && npx shadcn add <component>    # run from inside web/
```

Env template: `web/.env.example` (`NEXT_PUBLIC_API_URL`).

## Rules

- Default to **Server Components**. Add `"use client"` only when a component needs state, effects, event handlers or browser APIs, and push it as far down the tree (leaf components) as possible.
- Use **Server Actions** for mutations (forms, create/update/delete) when they fit better than a client-side fetch.
- The web never accesses the database: Server Components and Server Actions call the Nest API.
- Tailwind v4 is CSS-first (`app/globals.css`); there is no `tailwind.config`.
- shadcn style `base-nova` uses Base UI (`@base-ui/react`), not Radix.
