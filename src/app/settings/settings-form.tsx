"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  loadSettings,
  MAX_ROWS,
  saveSettings,
  settingsSchema,
  type Settings,
} from "./settings";

type Errors = Partial<Record<keyof Settings, string>>;

const FIELDS = ["name", "answerLength", "rowsShared"] as const;

const inputClass =
  "mt-1 block w-full rounded border border-field bg-surface px-3 py-2 aria-invalid:border-danger";

export function SettingsForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "saved" | "failed">("idle");

  // localStorage is only available in the browser, so fill the form after mount.
  useEffect(() => {
    const saved = loadSettings();
    const form = formRef.current;
    if (!saved || !form) return;
    for (const field of FIELDS) {
      const control = form.elements.namedItem(field) as HTMLInputElement | HTMLSelectElement;
      control.value = String(saved[field]);
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const rows = String(data.get("rowsShared")).trim();
    const result = settingsSchema.safeParse({
      name: data.get("name"),
      answerLength: data.get("answerLength"),
      rowsShared: rows === "" ? undefined : Number(rows),
    });

    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        next[issue.path[0] as keyof Settings] ??= issue.message;
      }
      setErrors(next);
      setStatus("idle");
      const firstInvalid = FIELDS.find((field) => next[field]);
      if (firstInvalid) (form.elements.namedItem(firstInvalid) as HTMLElement).focus();
      return;
    }

    setErrors({});
    setStatus(saveSettings(result.data) ? "saved" : "failed");
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      onChange={() => setStatus("idle")}
      className="mt-8 max-w-md space-y-6"
    >
      <div>
        <label htmlFor="name" className="font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          className={inputClass}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        <FieldError id="name-error" message={errors.name} />
      </div>

      <div>
        <label htmlFor="answerLength" className="font-medium">
          Answer length
        </label>
        <select
          id="answerLength"
          name="answerLength"
          defaultValue="medium"
          className={inputClass}
          aria-invalid={Boolean(errors.answerLength)}
          aria-describedby={errors.answerLength ? "answerLength-error" : undefined}
        >
          <option value="short">Short</option>
          <option value="medium">Medium</option>
          <option value="long">Long</option>
        </select>
        <FieldError id="answerLength-error" message={errors.answerLength} />
      </div>

      <div>
        <label htmlFor="rowsShared" className="font-medium">
          Rows shared with the AI
        </label>
        <input
          id="rowsShared"
          name="rowsShared"
          type="number"
          min={0}
          max={MAX_ROWS}
          step={1}
          defaultValue={20}
          className={inputClass}
          aria-invalid={Boolean(errors.rowsShared)}
          aria-describedby={
            errors.rowsShared ? "rowsShared-hint rowsShared-error" : "rowsShared-hint"
          }
        />
        <p id="rowsShared-hint" className="mt-1 text-sm text-muted">
          From 0 to {MAX_ROWS}. With 0, only a summary of your columns is sent.
        </p>
        <FieldError id="rowsShared-error" message={errors.rowsShared} />
      </div>

      <button
        type="submit"
        className="rounded bg-primary px-4 py-2 font-medium text-surface hover:bg-primary-dark"
      >
        Save settings
      </button>

      <p role="status" className={status === "failed" ? "text-danger" : "text-primary"}>
        {status === "saved" && "Settings saved."}
        {status === "failed" && "Your browser blocked saving, so nothing was saved."}
      </p>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-danger">
      {message}
    </p>
  );
}
