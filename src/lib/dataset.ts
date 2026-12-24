import Papa from "papaparse";

/** A CSV as loaded in the browser. Every cell is kept as the text in the file. */
export interface Dataset {
  name: string;
  columns: string[];
  rows: string[][];
}

export const MAX_FILE_BYTES = 2_000_000; // localStorage holds about 5 MB
export const MAX_COLUMNS = 50;

export type ParseResult =
  | { ok: true; dataset: Dataset; warning?: string }
  | { ok: false; error: string };

export function parseCsv(name: string, text: string): ParseResult {
  const { data, errors } = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), {
    skipEmptyLines: "greedy",
  });
  const [header, ...body] = data;

  if (!header) return { ok: false, error: "This file is empty." };
  if (errors.some(({ type }) => type === "Quotes")) {
    return { ok: false, error: "This file has a quote mark that is never closed." };
  }
  if (body.length === 0) {
    return { ok: false, error: "This file has a header but no rows under it." };
  }
  if (header.length > MAX_COLUMNS) {
    return { ok: false, error: `Use a file with ${MAX_COLUMNS} columns or fewer.` };
  }

  const columns = uniqueNames(header);
  const uneven = body.filter((row) => row.length !== columns.length).length;
  const rows = body.map((row) => columns.map((_, i) => (row[i] ?? "").trim()));
  return {
    ok: true,
    dataset: { name, columns, rows },
    warning: uneven
      ? `${uneven} ${uneven === 1 ? "row has" : "rows have"} a different number of cells than the header. Check the preview.`
      : undefined,
  };
}

/** Blank names become "Column 2" and repeats get a number, so each column can be told apart. */
function uniqueNames(header: string[]): string[] {
  const used = new Set<string>();
  return header.map((cell, index) => {
    const base = cell.trim() || `Column ${index + 1}`;
    let name = base;
    for (let n = 2; used.has(name); n++) name = `${base} (${n})`;
    used.add(name);
    return name;
  });
}

/** Reads "1234", "1,234.50", "$12" and "-3%". Anything else is null, never a guess. */
export function toNumber(cell: string): number | null {
  const match = /^(-?)\s*[$€£]?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?\s*%?$/.exec(cell.trim());
  if (!match) return null;
  const [, sign, whole, decimals = ""] = match;
  return Number(`${sign}${whole.replaceAll(",", "")}${decimals}`);
}
