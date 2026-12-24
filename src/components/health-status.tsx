"use client";

import { useEffect, useState } from "react";
import { z } from "zod";

const healthSchema = z.object({
  status: z.literal("ok"),
  checkedAt: z.iso.datetime(),
  environment: z.string(),
  commit: z.string().nullable(),
  aiConfigured: z.boolean(),
});

type State =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; health: z.infer<typeof healthSchema> };

export function HealthStatus() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/health", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        const health = healthSchema.parse(await response.json());
        setState({ kind: "ready", health });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  if (state.kind === "loading") {
    return <p role="status" className="mt-8">Checking…</p>;
  }

  if (state.kind === "error") {
    return (
      <div role="alert" className="mt-8">
        <p className="text-danger">The service didn&apos;t answer.</p>
        <button
          type="button"
          onClick={() => {
            setState({ kind: "loading" });
            setAttempt((n) => n + 1);
          }}
          className="mt-4 rounded-md border border-primary px-4 py-2 font-medium text-primary hover:bg-tint"
        >
          Check again
        </button>
      </div>
    );
  }

  const { health } = state;
  const rows = [
    ["Service", "Running"],
    ["AI key", health.aiConfigured ? "Set up" : "Missing"],
    ["Environment", health.environment],
    ["Version", health.commit ?? "local build"],
    ["Checked", new Date(health.checkedAt).toLocaleString()],
  ];
  return (
    <dl className="mt-8 divide-y divide-line rounded-md border border-line bg-surface">
      {rows.map(([term, value]) => (
        <div key={term} className="flex justify-between gap-4 px-4 py-3">
          <dt className="text-muted">{term}</dt>
          <dd className="text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
