import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS, SETTINGS_KEY } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

const ROWS_ERROR = "Enter a whole number from 0 to 200.";

const nameField = () => screen.getByLabelText(/display name/i);
const rowsField = () => screen.getByLabelText(/rows shared/i);
const saveButton = () => screen.getByRole("button", { name: "Save settings" });

function stored(): unknown {
  return JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null");
}

async function replace(field: HTMLElement, text: string) {
  await userEvent.clear(field);
  if (text) await userEvent.type(field, text);
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("SettingsForm", () => {
  it("starts with the defaults", () => {
    render(<SettingsForm />);
    expect(nameField()).toHaveValue("");
    expect(screen.getByRole("radio", { name: "Short" })).toBeChecked();
    expect(rowsField()).toHaveValue("20");
  });

  it("saves rows as a number and announces it", async () => {
    render(<SettingsForm />);
    await replace(rowsField(), "20");
    await userEvent.click(screen.getByRole("radio", { name: "Detailed" }));
    await userEvent.click(saveButton());
    expect(stored()).toEqual({
      displayName: "",
      answerLength: "detailed",
      rowsShared: 20,
    });
    expect(screen.getByRole("status")).toHaveTextContent("Settings saved");
  });

  it.each(["", "-1", "201", "2.5", "abc"])(
    "rejects %j rows, saves nothing and focuses the field",
    async (value) => {
      render(<SettingsForm />);
      await replace(rowsField(), value);
      await userEvent.click(saveButton());
      expect(screen.getByText(ROWS_ERROR)).toBeInTheDocument();
      expect(rowsField()).toBeInvalid();
      expect(rowsField()).toHaveAccessibleDescription(
        expect.stringContaining(ROWS_ERROR),
      );
      expect(rowsField()).toHaveFocus();
      expect(stored()).toBeNull();
      expect(screen.getByRole("status")).toHaveTextContent(/^$/);
    },
  );

  it("trims the name", async () => {
    render(<SettingsForm />);
    await replace(nameField(), "  Adham  ");
    await userEvent.click(saveButton());
    expect(stored()).toMatchObject({ displayName: "Adham" });
    expect(nameField()).toHaveValue("Adham");
  });

  it("accepts 40 characters after trimming", async () => {
    render(<SettingsForm />);
    await replace(nameField(), ` ${"a".repeat(40)} `);
    await userEvent.click(saveButton());
    expect(stored()).toMatchObject({ displayName: "a".repeat(40) });
  });

  it("focuses the first invalid field when several are invalid", async () => {
    render(<SettingsForm />);
    await replace(nameField(), "a".repeat(41));
    await replace(rowsField(), "201");
    await userEvent.click(saveButton());
    expect(nameField()).toHaveFocus();
    expect(nameField()).toBeInvalid();
    expect(nameField()).toHaveAccessibleDescription("Use 40 characters or fewer.");
    expect(rowsField()).toBeInvalid();
    expect(stored()).toBeNull();
  });

  it("clears the saved message when a field changes", async () => {
    render(<SettingsForm />);
    await userEvent.click(saveButton());
    expect(screen.getByRole("status")).toHaveTextContent("Settings saved");
    await userEvent.click(screen.getByRole("radio", { name: "Medium" }));
    expect(screen.getByRole("status")).toHaveTextContent(/^$/);
  });

  it("resets to the defaults and saves them", async () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ displayName: "Adham", answerLength: "medium", rowsShared: 5 }),
    );
    render(<SettingsForm />);
    expect(nameField()).toHaveValue("Adham");
    await replace(rowsField(), "abc");
    await userEvent.click(saveButton());
    await userEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(stored()).toEqual(DEFAULT_SETTINGS);
    expect(nameField()).toHaveValue("");
    expect(rowsField()).toHaveValue("20");
    expect(rowsField()).toBeValid();
    expect(screen.getByRole("status")).toHaveTextContent("Settings saved");
  });

  it("shows the defaults when stored data is corrupt", () => {
    localStorage.setItem(SETTINGS_KEY, "{not json");
    render(<SettingsForm />);
    expect(rowsField()).toHaveValue("20");
  });

  it("does not claim success when storage fails", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    render(<SettingsForm />);
    await userEvent.click(saveButton());
    expect(screen.getByRole("status")).toHaveTextContent(/could not be saved/);
  });

  it("hydrates without a mismatch, then shows stored values", async () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ displayName: "Adham", answerLength: "medium", rowsShared: 5 }),
    );
    const consoleError = vi.spyOn(console, "error");
    const onRecoverableError = vi.fn();
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(<SettingsForm />);
    expect(rowsField()).toHaveValue("20");
    expect(rowsField()).toBeDisabled();

    const root = await act(async () =>
      hydrateRoot(container, <SettingsForm />, { onRecoverableError }),
    );
    expect(rowsField()).toHaveValue("5");
    expect(rowsField()).toBeEnabled();
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();

    act(() => root.unmount());
    container.remove();
  });
});
