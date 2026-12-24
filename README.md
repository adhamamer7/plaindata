# PlainData

Load a CSV and ask questions about it in plain English. PlainData is for people who have a spreadsheet but don't write formulas or code.

**Live app:** https://plaindata.vercel.app

Your file stays in the browser. The AI receives calculated totals per column and category, common values, and only as many rows as you allow in Settings (20 by default).

## Run it

```bash
npm install
cp .env.example .env.local   # then add ONE API key
npm run dev
```

It needs Node 22. Without a key everything works except the answers. A Claude key is paid; a Gemini key has a free tier. [.env.example](.env.example) has links to both.

| Command | What it does |
| --- | --- |
| `npm test` | Unit and component tests |
| `npm run coverage` | Tests with a coverage report |
| `npm run typecheck` | Route types, then TypeScript |
| `npm run lint` | ESLint |
| `npm run build` | Production build |

## Screens

| Route | Screen |
| --- | --- |
| `/` | Home |
| `/data` | Load and preview a CSV, or use the sample |
| `/ask` | Streaming chat about the file |
| `/settings` | Name, answer length, rows shared |
| `/health` | Service status, fetched from `/api/health` |
| `/playground` | Component practice page, not part of the app |

## How the AI part works

1. [summary.ts](src/lib/summary.ts) calculates sums, averages and totals per category in the browser, over every row. The AI explains numbers; it doesn't do the arithmetic.
2. [route.ts](src/app/api/chat/route.ts) validates the request and streams the answer with the AI SDK. The API key is read here, on the server.
3. [config.ts](src/lib/ai/config.ts) holds the model, limits and instructions.
4. [chat.tsx](src/components/chat.tsx) shows the stream, with Stop, retry and scrolling that lets go when you scroll up. If the AI fails, it shows the calculated totals instead.

## Deploy to Vercel

1. Import the repo at vercel.com/new. The defaults are right.
2. Add `ANTHROPIC_API_KEY` or `GOOGLE_GENERATIVE_AI_API_KEY` under Settings, Environment Variables, for Production and Preview.
3. Redeploy, then open `/health`. "AI key" should say "Set up".

Every push to another branch gets its own preview URL.

The chat has no login or rate limit, so anyone with the URL can use your quota. Set a spending limit with the AI provider.

## Known limits

- The AI can't see combinations the summary doesn't include, such as revenue by region *and* month. It is told to say so.
- Numbers must look like `1,234.50`. A European `1.234,50` is read as text.
- Files up to 2 MB and 50 columns.
- A conversation is lost on refresh.

## Notes

- [docs/CAPSTONE.md](docs/CAPSTONE.md): brief, tests, audits, failure handling and deployment checklist
- [SPEC.md](SPEC.md): scope
- [WORKFLOW.md](WORKFLOW.md): one form built twice, with a vague and a precise prompt
- [playground/NOTES.md](playground/NOTES.md): my components compared with shadcn/ui

Built with Claude Code.
