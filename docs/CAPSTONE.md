# PlainData: capstone entry

## Project brief
People get spreadsheets they can't analyse, because formulas and pivot tables are a skill of their own. PlainData lets a shop owner, a club treasurer or a student load a CSV and ask about it in plain English. The idea was chosen because it turns raw data into something a non-technical person can use, and because the AI has a real job: understanding the question and explaining the numbers.

## Links
- Live app: https://plaindata.vercel.app (press "Use sample data" to try it without a file)
- Repository: https://github.com/adhamamer7/plaindata
- Setup, architecture, AI integration and known limits: [README](../README.md)

## Testing
86 tests pass, with 87% of statements covered (`npm run coverage`). Five of the six app components have their own tests: chat, data loader, settings form, health status and message text.

| Flow | Checked by |
| --- | --- |
| Load a file, preview it, recover from a bad one | `data-loader.test.tsx` |
| Ask, stream, follow up, stop, ask again | `chat.test.tsx` |
| AI unavailable: message, retry, calculated totals | `chat.test.tsx` |
| Half-finished formatting never shows stray symbols | `message-text.test.tsx` |
| Totals are right over every row | `dataset.test.ts` |

## Performance and accessibility
The live `/ask` page scores 100 for performance, accessibility, best practices and SEO on mobile: [PageSpeed Insights report](https://pagespeed.web.dev/analysis/https-plaindata-vercel-app-ask/q3d4li8q83o1etvuucjp17?form_factor=mobile), 24 December 2026.

Lighthouse on the production build, run locally the same day:

| Screen | Mobile performance | Desktop performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- |
| `/` | 97 | 100 | 100 | 100 | 100 |
| `/data` | 100 | 100 | 100 | 100 | 100 |
| `/ask` | 95 to 99 | 100 | 100 | 100 | 100 |
| `/settings` | 98 | 100 | 100 | 100 | 100 |
| `/health` | 99 | 100 | 100 | 100 | 100 |

axe-core reported 0 violations on every screen at 375px and 1280px, and on a conversation with an answer and an error.

**One improvement from the audit.** `/ask` scored 90 on mobile, with its largest text appearing after 3.3 seconds. The page showed only "Loading…" until its JavaScript had run. A sentence of real content now comes from the server, and the same measure is 0.8 seconds over three runs.

## How it fails safely

| What goes wrong | What the user sees |
| --- | --- |
| No API key, or the AI service is down | A plain message, "Try again", and the totals PlainData calculated without AI |
| The AI is too slow | After 30 seconds at most, a message and "Try again" |
| The connection drops mid-answer | The part already written stays, with "Try again" |
| The file is empty, broken or too big | The reason, and any file loaded before stays |
| Stored settings are corrupt | The defaults |
| The question can't be answered from the file | The AI is told to say what is missing instead of guessing |

## What testing the live site found
The first real question on Vercel hung for 60 seconds and then showed an empty screen. Every local test had passed, because the stand-in AI always answered.

- The model now has 30 seconds to answer, and an answer that never arrives shows an error with "Try again".
- The default Gemini model changed to Flash-Lite, which has a larger free quota.
- One answer said "$5,622" for a file that never names a currency. The instructions now forbid adding units the file doesn't show.
- "Use sample data" looked broken when the sample was already loaded. The button now disappears, and the file's heading takes focus.

## Deployment checklist

- [x] Tests, type check, lint and production build pass
- [x] No keys in the repository; `.env.example` lists the names only
- [x] The API key is read on the server only, and is absent from the browser code
- [x] Request size, history and answer length are capped
- [x] Every screen checked at 375px and 1280px
- [x] Key added in Vercel
- [x] `/health` on the live site shows "AI key: Set up"
- [x] Real questions answered on the live site, and the numbers checked against the file
- [x] A push to another branch gets its own preview deployment
- [x] Quota checked with the AI provider: Gemini free tier, 500 requests a day and 15 a minute, billing off
- [x] Signed off by Adham Amer, 24 December 2026

**Rollback.** In Vercel, open Deployments, pick the last good one and choose Instant Rollback. Then run `git revert` on the bad commit so `main` matches.

**Monitoring.** `/health` shows whether the service answers, which commit is live and whether a key is set. Failed AI calls are logged as "Chat stream failed" in the Vercel logs.

## Reflection
**What was hardest, and why?** Trying to do the work by myself before using AI.

**What would I do differently next time?** I would work on being more efficient overall when I take on a capstone.

**What surprised me?** How simple the capstone was once I understood what I needed to do.
