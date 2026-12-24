# PlainData

@AGENTS.md

Upload a CSV, ask questions about it in plain English. Scope is in SPEC.md.

## Stack
- Next.js App Router, React, TypeScript (strict), Tailwind v4
- zod for validation, Vitest + Testing Library for tests

## Commands
- `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test`

## Conventions
- Server Components by default. Add `"use client"` only to the component that needs interactivity.
- Colours come from the tokens in `src/app/globals.css`.
- Conventional Commits.
