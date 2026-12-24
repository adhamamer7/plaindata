import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  type Settings,
  loadSettings,
  parseRows,
  saveSettings,
} from "./settings";

const valid: Settings = {
  displayName: "Adham",
  answerLength: "medium",
  rowsShared: 50,
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("loadSettings", () => {
  it("returns the defaults when nothing is stored", () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it("returns what was saved", () => {
    expect(saveSettings(valid)).toBe(true);
    expect(loadSettings()).toEqual(valid);
  });

  it.each([
    ["broken JSON", "{not json"],
    ["null", "null"],
    ["a missing field", JSON.stringify({ displayName: "Adham" })],
    ["an unknown answer length", JSON.stringify({ ...valid, answerLength: "long" })],
    ["rows as a string", JSON.stringify({ ...valid, rowsShared: "50" })],
    ["rows out of range", JSON.stringify({ ...valid, rowsShared: 5000 })],
  ])("falls back to the defaults for %s", (_case, stored) => {
    localStorage.setItem(SETTINGS_KEY, stored);
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it("falls back to the defaults when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });
});

describe("saveSettings", () => {
  it.each([-1, 201, 2.5, NaN])("does not store %s rows", (rowsShared) => {
    saveSettings(valid);
    expect(saveSettings({ ...valid, rowsShared })).toBe(false);
    expect(loadSettings()).toEqual(valid);
  });

  it("returns false when storage is full or blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    expect(saveSettings(valid)).toBe(false);
  });
});

describe("parseRows", () => {
  it.each([
    ["0", 0],
    [" 20 ", 20],
    ["200", 200],
  ])("reads %j as %d", (input, expected) => {
    expect(parseRows(input)).toBe(expected);
  });

  it.each(["", " ", "-1", "2.5", "abc", "1e2", "0x10"])(
    "rejects %j",
    (input) => {
      expect(parseRows(input)).toBeNaN();
    },
  );
});
