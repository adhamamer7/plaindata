"use client";

import { type FormEvent, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { z } from "zod";
import {
  ANSWER_LENGTHS,
  DEFAULT_SETTINGS,
  MAX_ROWS_SHARED,
  type Settings,
  loadSettings,
  parseRows,
  saveSettings,
  settingsSchema,
} from "@/lib/settings";

/** What the inputs hold: rows stay as typed until submit. */
type Draft = Omit<Settings, "rowsShared"> & { rowsShared: string };
type Errors = { displayName?: string; rowsShared?: string };

const ANSWER_LABELS: Record<Settings["answerLength"], string> = {
  short: "Short",
  medium: "Medium",
  detailed: "Detailed",
};

const inputClass =
  "mt-2 block w-full rounded-md border border-field bg-surface px-3 py-2 text-base aria-invalid:border-danger";
const buttonClass = "rounded-md border border-primary px-4 py-2 font-medium";

function toDraft(settings: Settings): Draft {
  return { ...settings, rowsShared: String(settings.rowsShared) };
}

const subscribeToNothing = () => () => {};

export function SettingsForm() {
  // False on the server and while hydrating, then true. The key remounts the
  // fields at that point so they start from storage without a mismatch.
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  return <SettingsFields key={String(hydrated)} hydrated={hydrated} />;
}

function SettingsFields({ hydrated }: { hydrated: boolean }) {
  const [draft, setDraft] = useState(() =>
    toDraft(hydrated ? loadSettings() : DEFAULT_SETTINGS),
  );
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState({ id: 0, text: "" });
  const nameRef = useRef<HTMLInputElement>(null);
  const rowsRef = useRef<HTMLInputElement>(null);

  function announce(text: string) {
    setStatus((previous) => ({ id: previous.id + 1, text }));
  }

  function change(patch: Partial<Draft>) {
    setDraft((previous) => ({ ...previous, ...patch }));
    announce("");
  }

  function save(settings: Settings) {
    setErrors({});
    setDraft(toDraft(settings));
    announce(
      saveSettings(settings)
        ? "Settings saved"
        : "Settings could not be saved. Your browser may be blocking storage.",
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = settingsSchema.safeParse({
      ...draft,
      rowsShared: parseRows(draft.rowsShared),
    });
    if (result.success) {
      save(result.data);
      return;
    }

    const { fieldErrors } = z.flattenError(result.error);
    const next: Errors = {
      displayName: fieldErrors.displayName?.[0],
      rowsShared: fieldErrors.rowsShared?.[0],
    };
    // Render the errors first, so a screen reader reads them on focus.
    flushSync(() => {
      setErrors(next);
      announce("");
    });
    (next.displayName ? nameRef : rowsRef).current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8">
      {/* Disabled until hydrated: an early submit would put the values in the URL. */}
      <fieldset disabled={!hydrated} className="min-w-0 space-y-8">
        <legend className="sr-only">Settings</legend>

        <div>
          <label htmlFor="displayName" className="font-medium">
            Display name (optional)
          </label>
          <input
            ref={nameRef}
            id="displayName"
            name="displayName"
            type="text"
            autoComplete="nickname"
            className={inputClass}
            value={draft.displayName}
            onChange={(event) => {
              change({ displayName: event.target.value });
              setErrors((previous) => ({ ...previous, displayName: undefined }));
            }}
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={errors.displayName ? "displayName-error" : undefined}
          />
          {errors.displayName && (
            <p id="displayName-error" className="mt-2 text-danger">
              {errors.displayName}
            </p>
          )}
        </div>

        <fieldset className="min-w-0">
          <legend className="font-medium">Answer length</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {ANSWER_LENGTHS.map((length) => (
              <label key={length} className="flex items-center gap-2 py-1">
                <input
                  type="radio"
                  name="answerLength"
                  value={length}
                  className="size-4 accent-primary"
                  checked={draft.answerLength === length}
                  onChange={() => change({ answerLength: length })}
                />
                {ANSWER_LABELS[length]}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="rowsShared" className="font-medium">
            Rows shared with the AI
          </label>
          <p id="rowsShared-hint" className="mt-1 text-muted">
            How many rows of your CSV may be sent, from 0 to {MAX_ROWS_SHARED}.
          </p>
          {/* Not type="number": that hides text such as "abc" from the code. */}
          <input
            ref={rowsRef}
            id="rowsShared"
            name="rowsShared"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className={inputClass}
            value={draft.rowsShared}
            onChange={(event) => {
              change({ rowsShared: event.target.value });
              setErrors((previous) => ({ ...previous, rowsShared: undefined }));
            }}
            aria-invalid={Boolean(errors.rowsShared)}
            aria-describedby={
              errors.rowsShared
                ? "rowsShared-hint rowsShared-error"
                : "rowsShared-hint"
            }
          />
          {errors.rowsShared && (
            <p id="rowsShared-error" className="mt-2 text-danger">
              {errors.rowsShared}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className={`${buttonClass} bg-primary text-surface hover:bg-primary-dark`}
          >
            Save settings
          </button>
          <button
            type="button"
            onClick={() => save(DEFAULT_SETTINGS)}
            className={`${buttonClass} text-primary hover:bg-tint`}
          >
            Reset to defaults
          </button>
        </div>
      </fieldset>

      {/* The key makes a repeated save a new node, so it is announced again. */}
      <div role="status" className="mt-4 min-h-6">
        <span key={status.id}>{status.text}</span>
      </div>
    </form>
  );
}
