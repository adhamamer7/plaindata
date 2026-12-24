"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import type { Dataset } from "./dataset";

const KEY = "plaindata:dataset";
const schema = z.object({
  name: z.string(),
  columns: z.array(z.string()).min(1),
  rows: z.array(z.array(z.string())),
});

const listeners = new Set<() => void>();
let cache: { raw: string | null; dataset: Dataset | null } = { raw: null, dataset: null };

function read(): Dataset | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Storage is blocked. Treat it as no file.
  }
  // React compares snapshots by identity, so parse again only when the text changed.
  if (raw !== cache.raw) cache = { raw, dataset: parse(raw) };
  return cache.dataset;
}

function parse(raw: string | null): Dataset | null {
  try {
    return raw === null ? null : schema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Undefined while the page is still loading, null when no file is loaded. */
export function useDataset(): Dataset | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}

/** Returns false when the browser has no room for the file. */
export function saveDataset(dataset: Dataset | null): boolean {
  try {
    if (dataset) localStorage.setItem(KEY, JSON.stringify(dataset));
    else localStorage.removeItem(KEY);
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}
