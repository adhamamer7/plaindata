import { describe, expect, it } from "vitest";
import { parseCsv, toNumber } from "./dataset";
import { SAMPLE_CSV } from "./sample";
import { describeDataset, MAX_CONTEXT_CHARS } from "./summary";

function load(text: string) {
  const result = parseCsv("test.csv", text);
  if (!result.ok) throw new Error(result.error);
  return result;
}

describe("parseCsv", () => {
  it("reads quoted commas, semicolons and a byte order mark", () => {
    expect(load('\uFEFFname,city\n"Amer, Adham",Cairo\n').dataset).toMatchObject({
      columns: ["name", "city"],
      rows: [["Amer, Adham", "Cairo"]],
    });
    expect(load("a;b\n1;2").dataset.columns).toEqual(["a", "b"]);
  });

  it("names blank and repeated columns", () => {
    expect(load("a,,a\n1,2,3").dataset.columns).toEqual(["a", "Column 2", "a (2)"]);
  });

  it("warns about uneven rows and fills the gaps", () => {
    const { dataset, warning } = load("a,b\n1\n2,3");
    expect(dataset.rows).toEqual([["1", ""], ["2", "3"]]);
    expect(warning).toMatch(/^1 row has/);
  });

  it.each(["", "a,b", 'a,b\n"1,2'])("refuses %j with a reason", (text) => {
    expect(parseCsv("x.csv", text).ok).toBe(false);
  });
});

describe("toNumber", () => {
  it.each([["12", 12], ["1,234.50", 1234.5], ["$5", 5], ["-3%", -3], ["0", 0]])("%s", (cell, n) => {
    expect(toNumber(cell)).toBe(n);
  });
  it.each(["", "abc", "1e2", "12,34", "2026-01", "1.234,5"])("%j is not a number", (cell) => {
    expect(toNumber(cell)).toBeNull();
  });
});

describe("describeDataset", () => {
  const { dataset } = load("region,sales,note\nNorth,10,\nSouth,5,x\nNorth,2.5,y");

  it("calculates totals over every row, even when no rows are shared", () => {
    const text = describeDataset(dataset, 0);
    expect(text).toContain("- sales (number): sum 17.5, average 5.83, min 2.5, max 10");
    expect(text).toContain("- North: sum 12.5, average 6.25, from 2 rows");
    expect(text).toContain("- note (text, 1 empty)");
    expect(text).not.toContain("ROWS\n");
  });

  it("shares only the number of rows allowed", () => {
    const text = describeDataset(dataset, 1);
    expect(text).toContain("FIRST 1 OF 3 ROWS");
    expect(text).toContain('["North","10",""]');
    expect(text).not.toContain('["South"');
  });

  it("stays under the size limit the server accepts", () => {
    const wide = Array.from({ length: 50 }, (_, i) => `c${i}`).join(",");
    const row = Array(50).fill("x".repeat(80)).join(",");
    const big = load(`${wide}\n${Array(200).fill(row).join("\n")}`).dataset;
    expect(describeDataset(big, 200).length).toBeLessThanOrEqual(MAX_CONTEXT_CHARS);
  });

  it("matches the sample file", () => {
    const sample = load(SAMPLE_CSV).dataset;
    const units = sample.rows.reduce((sum, row) => sum + Number(row[3]), 0);
    expect(describeDataset(sample, 0)).toContain(`- units (number): sum ${units},`);
  });
});
