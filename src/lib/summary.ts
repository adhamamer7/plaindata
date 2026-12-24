import { type Dataset, toNumber } from "./dataset";

const MAX_GROUPS = 20;
const MAX_CELL = 80;
export const MAX_CONTEXT_CHARS = 60_000;

const round = (n: number) => Number(n.toFixed(2));
const clip = (s: string) => (s.length > MAX_CELL ? `${s.slice(0, MAX_CELL)}…` : s);

type Column =
  | { name: string; kind: "number"; values: (number | null)[]; missing: number }
  | { name: string; kind: "text"; values: string[]; missing: number };

function readColumn({ columns, rows }: Dataset, index: number): Column {
  const cells = rows.map((row) => row[index]);
  const missing = cells.filter((cell) => cell === "").length;
  const numbers = cells.map(toNumber);
  const isNumber =
    missing < cells.length && cells.every((cell, i) => cell === "" || numbers[i] !== null);
  return isNumber
    ? { name: columns[index], kind: "number", values: numbers, missing }
    : { name: columns[index], kind: "text", values: cells, missing };
}

/**
 * The text the AI gets about a file. Totals are calculated here, over every row,
 * because language models are unreliable at arithmetic.
 */
export function describeDataset(dataset: Dataset, rowsShared: number): string {
  const { name, rows } = dataset;
  const columns = dataset.columns.map((_, index) => readColumn(dataset, index));
  const parts = [`File: ${clip(name)}`, `Rows: ${rows.length}`, "", "COLUMNS"];

  for (const column of columns) {
    const missing = column.missing ? `, ${column.missing} empty` : "";
    if (column.kind === "number") {
      const present = column.values.filter((value) => value !== null);
      const sum = present.reduce((a, b) => a + b, 0);
      const min = present.reduce((a, b) => Math.min(a, b));
      const max = present.reduce((a, b) => Math.max(a, b));
      parts.push(
        `- ${column.name} (number${missing}): sum ${round(sum)}, average ${round(sum / present.length)}, min ${min}, max ${max}`,
      );
    } else {
      const counts = countValues(column.values);
      const list = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);
      parts.push(
        `- ${column.name} (text${missing}): ${counts.size} different values, most common ${list
          .map(([value, count]) => `${clip(value)} (${count})`)
          .join(", ")}`,
      );
    }
  }

  // Totals per category answer most questions, such as "which region sold most?"
  for (const group of columns) {
    if (group.kind !== "text") continue;
    const size = countValues(group.values).size;
    if (size < 2 || size > MAX_GROUPS) continue;
    for (const column of columns) {
      if (column.kind !== "number") continue;
      parts.push("", `${column.name} BY ${group.name}`, ...totalsBy(group.values, column.values));
    }
  }

  const summary = parts.join("\n").slice(0, MAX_CONTEXT_CHARS);
  const shared = rows.slice(0, rowsShared);
  if (shared.length === 0) return summary;

  const lines = [
    "",
    "",
    `FIRST ${shared.length} OF ${rows.length} ROWS`,
    JSON.stringify(dataset.columns),
    ...shared.map((row) => JSON.stringify(row.map(clip))),
  ];
  return (summary + lines.join("\n")).slice(0, MAX_CONTEXT_CHARS);
}

function countValues(values: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (value !== "") counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function totalsBy(groups: string[], values: (number | null)[]): string[] {
  const totals = new Map<string, { sum: number; count: number }>();
  groups.forEach((group, i) => {
    const value = values[i];
    if (group === "" || value === null) return;
    const total = totals.get(group) ?? { sum: 0, count: 0 };
    totals.set(group, { sum: total.sum + value, count: total.count + 1 });
  });
  return [...totals]
    .sort((a, b) => b[1].sum - a[1].sum)
    .map(
      ([group, { sum, count }]) =>
        `- ${clip(group)}: sum ${round(sum)}, average ${round(sum / count)}, from ${count} rows`,
    );
}
