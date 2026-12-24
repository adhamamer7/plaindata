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

## Rules learned from the workflow drill (see WORKFLOW.md)
- Never pass form input straight to `Number()`. Check the text first, as `parseRows` in `src/lib/settings.ts` does. `Number("")` is 0 and `Number("1e2")` is 100.
- A field is required only if the spec says so. Label the others "(optional)".
- A field's error clears when that field changes, and each form has a test for it.
- Read `localStorage` through `useSyncExternalStore`, never by setting state or inputs in an effect.
- Every new form ships with tests for empty, too low, too high and non-numeric input.
