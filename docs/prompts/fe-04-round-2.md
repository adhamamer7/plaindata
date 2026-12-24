Build the settings screen at `/settings` for PlainData.

Read first: `SPEC.md` (Screens and Rules), `CLAUDE.md`, `src/app/globals.css` (tokens), `src/app/layout.tsx`, `vitest.config.mts`.

Work in this order: explore those files, write a short plan, then code.

**Files**
- `src/lib/settings.ts`: zod schema, `Settings` type inferred from it, `DEFAULT_SETTINGS`, `loadSettings()`, `saveSettings()`.
- `src/app/settings/page.tsx`: Server Component with the heading and page metadata.
- `src/components/settings-form.tsx`: the only Client Component.
- `src/components/settings-form.test.tsx` and `src/lib/settings.test.ts`.

**Fields**
- `displayName`: optional text, trimmed, 40 characters at most.
- `answerLength`: `short` | `medium` | `detailed`, radio group, default `short`.
- `rowsShared`: whole number from 0 to 200, default 20. This is how many rows of the user's CSV may be sent to the AI, so an invalid value must never be saved.

**Behaviour**
- Saves to `localStorage` under `plaindata:settings`. Corrupt or out-of-date stored data falls back to the defaults without crashing.
- Validate on submit. Show each error next to its field, link it with `aria-describedby`, set `aria-invalid`, and move focus to the first invalid field.
- After a save, announce "Settings saved" in a `role="status"` region. Clear that message when a field changes.
- "Reset to defaults" restores and saves the defaults.
- No hydration warning, and no `setState` directly in an effect body.

**Examples**
- rows `20` saves the number 20, not the string "20".
- rows `` (empty), `-1`, `201`, `2.5`, `abc` each show "Enter a whole number from 0 to 200." and save nothing.
- name `"  Adham  "` saves as `"Adham"`.

**Constraints**
- No new dependencies. Tokens only, no raw hex. No `any`. Works at 375px wide.

**Verify**
Write it, then write tests for every example above plus the corrupt-storage and focus cases. Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`, and fix what fails. Report the real output.
