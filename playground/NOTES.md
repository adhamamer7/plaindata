# Notes: my components and shadcn/ui

Three components built from the ARIA Authoring Practices patterns, with no library: [modal](modal.tsx), [tabs](tabs.tsx) and [disclosure](disclosure.tsx). The shadcn/ui versions are in [shadcn/](shadcn). Both sets run at `/playground`.

## Keyboard check

| Component | Keys | Result |
| --- | --- | --- |
| Modal | Tab, Shift+Tab | Focus wraps inside the dialog |
| Modal | Escape | Closes, focus goes back to the button that opened it |
| Tabs | Left, Right, Home, End | Moves focus and selects, wraps at both ends |
| Tabs | Tab | Goes from the selected tab to its panel |
| Disclosure | Enter, Space | Opens and closes, `aria-expanded` follows |

The same checks are automated in [playground.test.tsx](playground.test.tsx).

## What shadcn handled that mine misses

shadcn's files are mostly styling. The behaviour comes from Radix, which they wrap. I opened both dialogs in Chrome and ran the same steps.

1. **The page behind still scrolls.** With my modal open, a mouse wheel moved the page 300px. With shadcn's it moved 0, because Radix sets `overflow: hidden` on the body.
2. **The background is only covered, not hidden.** Mine relies on `aria-modal="true"`. Radix also puts `aria-hidden` on everything outside the dialog, which helps screen readers that ignore `aria-modal`.
3. **Focus can escape.** My trap only listens for Tab. When a script focused a footer link, focus left my dialog and stayed out. Radix pulled it back in.
4. **Tabs only go one way.** Mine are always horizontal and left to right. shadcn's take `orientation` and `dir`, so arrow keys can follow a vertical or right-to-left layout. They also support disabled tabs.

## What still needs checking when using shadcn

- `DialogTitle` is a separate piece. Leave it out and the dialog has no name. My modal makes `title` a required prop.
- Its inactive tab text is `text-foreground/60`. With this project's colours, axe reported that as too low in contrast, so the demo overrides it.

For the app itself I would use shadcn's dialog and tabs, and keep my disclosure, since a native button already does that job.
