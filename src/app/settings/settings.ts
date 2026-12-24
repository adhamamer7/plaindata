import { z } from "zod";

export const MAX_ROWS = 100;

const rowsMessage = `Enter a whole number from 0 to ${MAX_ROWS}.`;

export const settingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(50, "Use 50 characters or fewer."),
  answerLength: z.enum(["short", "medium", "long"], "Choose an answer length."),
  rowsShared: z
    .number(rowsMessage)
    .int(rowsMessage)
    .min(0, rowsMessage)
    .max(MAX_ROWS, rowsMessage),
});

export type Settings = z.infer<typeof settingsSchema>;

const STORAGE_KEY = "plaindata:settings";

/** Returns the saved settings, or null if there are none or they are unreadable. */
export function loadSettings(): Settings | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === null ? null : settingsSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** Returns false if the browser refused to store the settings. */
export function saveSettings(settings: Settings): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}
