import { z } from "zod";

export const SETTINGS_KEY = "plaindata:settings";

export const ANSWER_LENGTHS = ["short", "medium", "detailed"] as const;
export const MAX_NAME_LENGTH = 40;
export const MAX_ROWS_SHARED = 200;

const ROWS_ERROR = `Enter a whole number from 0 to ${MAX_ROWS_SHARED}.`;

export const settingsSchema = z.object({
  displayName: z
    .string()
    .trim()
    .max(MAX_NAME_LENGTH, `Use ${MAX_NAME_LENGTH} characters or fewer.`),
  answerLength: z.enum(ANSWER_LENGTHS),
  rowsShared: z
    .number(ROWS_ERROR)
    .int(ROWS_ERROR)
    .min(0, ROWS_ERROR)
    .max(MAX_ROWS_SHARED, ROWS_ERROR),
});

export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  displayName: "",
  answerLength: "short",
  rowsShared: 20,
};

/** Digits only: `Number("")` is 0, which would pass validation by accident. */
export function parseRows(input: string): number {
  const text = input.trim();
  return /^\d+$/.test(text) ? Number(text) : NaN;
}

/** Browser only. Missing, corrupt or out-of-date data gives the defaults. */
export function loadSettings(): Settings {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) ?? "null",
    );
    const result = settingsSchema.safeParse(stored);
    return result.success ? result.data : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Returns false, leaving storage as it was, if the settings are invalid or storage is unavailable. */
export function saveSettings(settings: Settings): boolean {
  const result = settingsSchema.safeParse(settings);
  if (!result.success) return false;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(result.data));
    return true;
  } catch {
    return false;
  }
}
