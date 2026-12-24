"use client";

import Link from "next/link";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { MAX_FILE_BYTES, parseCsv } from "@/lib/dataset";
import { saveDataset, useDataset } from "@/lib/dataset-store";
import { SAMPLE_CSV, SAMPLE_NAME } from "@/lib/sample";

const PREVIEW_ROWS = 10;
const secondaryButton =
  "rounded-md border border-primary px-4 py-2 font-medium text-primary hover:bg-tint";

export function DataLoader() {
  const dataset = useDataset();
  const inputRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [loads, setLoads] = useState(0);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  // Shows where the result is, and catches focus when the sample button disappears.
  useEffect(() => {
    if (loads > 0) headingRef.current?.focus();
  }, [loads]);

  function load(name: string, text: string) {
    const result = parseCsv(name, text);
    if (!result.ok) {
      setWarning("");
      setError(result.error);
      return;
    }
    const saved = saveDataset(result.dataset);
    setError(saved ? "" : "Your browser has no room for this file. Try a smaller one.");
    setWarning(saved ? (result.warning ?? "") : "");
    if (saved) setLoads((count) => count + 1);
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // so the same file can be picked again after a fix
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setWarning("");
      setError("This file is over 2 MB. Try one with fewer rows.");
      return;
    }
    try {
      load(file.name, await file.text());
    } catch {
      setWarning("");
      setError("Your browser couldn't read this file.");
    }
  }

  if (dataset === undefined) return <p className="mt-8 text-muted">Loading…</p>;

  return (
    <div className="mt-8">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        aria-label="CSV file"
        className="hidden"
        onChange={handleFile}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-md border border-primary bg-primary px-4 py-2 font-medium text-surface hover:bg-primary-dark"
        >
          {dataset ? "Choose another CSV" : "Choose a CSV"}
        </button>
        {/* Loading the sample twice changes nothing, so the button would look broken. */}
        {dataset?.name !== SAMPLE_NAME && (
          <button type="button" onClick={() => load(SAMPLE_NAME, SAMPLE_CSV)} className={secondaryButton}>
            Use sample data
          </button>
        )}
      </div>
      <p className="mt-3 text-sm text-muted">Up to 2 MB, with column names in the first row.</p>

      <div role="alert">{error && <p className="mt-4 text-danger">{error}</p>}</div>

      {dataset && (
        <section aria-labelledby="file-name" className="mt-10">
          <h2 ref={headingRef} id="file-name" tabIndex={-1} className="text-2xl break-words outline-none">
            {dataset.name}
          </h2>
          <p role="status" className="mt-2 text-muted">
            {dataset.rows.length} {dataset.rows.length === 1 ? "row" : "rows"},{" "}
            {dataset.columns.length} {dataset.columns.length === 1 ? "column" : "columns"}. {warning}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/ask"
              className="rounded-md border border-primary bg-primary px-4 py-2 font-medium text-surface hover:bg-primary-dark"
            >
              Ask about this file
            </Link>
            <button
              type="button"
              onClick={() => {
                saveDataset(null);
                setWarning("");
                setError("");
              }}
              className={secondaryButton}
            >
              Remove file
            </button>
          </div>
          <div
            role="region"
            aria-label="File preview"
            tabIndex={0}
            className="mt-6 overflow-x-auto rounded-md border border-line bg-surface"
          >
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                First {Math.min(PREVIEW_ROWS, dataset.rows.length)} rows
              </caption>
              <thead className="border-b border-line">
                <tr>
                  {dataset.columns.map((column) => (
                    <th key={column} scope="col" className="px-3 py-2 font-medium whitespace-nowrap">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {dataset.rows.slice(0, PREVIEW_ROWS).map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c} className="max-w-60 truncate px-3 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
