# PlainData spec

**Problem.** People get spreadsheets they can't analyse, because pivot tables and formulas are a skill of their own.

**Who it's for.** Non-technical people with a CSV and a question: a shop owner with a sales export, a club treasurer, a student with survey results.

**What it does.** You load a CSV, ask a question in plain English, and read a streamed answer that is based only on your file.

## Screens

| Route | Screen | Purpose |
| --- | --- | --- |
| `/` | Home | Explains the tool, links to Ask |
| `/data` | Your data | Load a CSV and preview it |
| `/ask` | Ask | Streaming chat about the loaded file |
| `/settings` | Settings | Name, answer length, rows shared with the AI |
| `/health` | Health check | Shows fetched service status |

## Rules
- The CSV stays in the browser. Only calculated totals, common values and the rows allowed in Settings go to the AI.
- The API key exists on the server only.
- If the file can't answer the question, the app says so.

## Out of scope for now
Accounts, saved files on a server, Excel files, charts.
