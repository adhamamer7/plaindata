# Workflow drill: one settings form, two prompts

Same feature, same base commit, two separate Claude agents, two branches.

- **Round one**, [`workflow-vague`](../../tree/workflow-vague): "make a settings page with a form".
- **Round two**, [`workflow-precise`](../../tree/workflow-precise): [the prompt](docs/prompts/fe-04-round-2.md) names files, fields, limits, example inputs and four checks to run.

Both branches were then run in Chrome at 375px with the same script.

| Check | Vague | Precise |
| --- | --- | --- |
| Save the untouched form | Blocked: "Enter your name." | Saved |
| Rows `1e2` | Saved as 100 | Rejected |
| Rows `150` | Rejected, limit is 100 | Saved, limit is 200 |
| Error after the value is corrected | Still marked invalid | Cleared |
| Reset to defaults | Missing | Works |
| axe violations | 0 | 0 |
| Tests in the branch | 0 | 39 |
| Lines added | 207 | 523 |

## Correctness
The clearest AI mistake is in round one. `settings.ts` has `name: z.string().trim().min(1, "Enter your name.")`, so someone who only wants to change the row limit can't save without giving a name. Nothing asked for that.

The second is `Number(rows)` in `settings-form.tsx`. `Number("1e2")` is 100, so it passes. Round two uses `/^\d+$/` before converting. This matters because the number controls how much of a user's file goes to the AI.

## Accessibility
The two are close. Both link errors with `aria-describedby`, set `aria-invalid` and focus the first bad field. Round one never clears an error until the next submit, so a corrected field is still announced as invalid. Round two also groups the radio buttons in a `fieldset` with a legend.

## Edge cases
Both survive corrupt storage. Round one fills the inputs in an effect, so defaults can flash before saved values. Round two reads storage through `useSyncExternalStore` and keeps the form disabled until it is ready.

## Review effort
The agent took 53 seconds for round one and 128 for round two. Round one still needed five fixes and all its tests, and the problems only showed up when it was run. Round two needed one change, outside the form: `typecheck` failed on a fresh clone, so it now runs `next typegen` first. Slower to generate, less left to do.

## Limits of this comparison
Round one's agent could see some background about this drill and the project's `SPEC.md`, so it did better than a truly blind prompt would. The gap is probably larger in practice.

## Rules added to `CLAUDE.md`
1. Never pass form input straight to `Number()`.
2. Only the fields the spec marks as required are required.
3. An error clears when its field changes.
4. Read `localStorage` with `useSyncExternalStore`, not an effect.
