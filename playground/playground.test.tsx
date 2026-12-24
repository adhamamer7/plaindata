import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Disclosure } from "./disclosure";
import { Modal } from "./modal";
import { Tabs } from "./tabs";

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Rename">
        <input aria-label="Name" />
      </Modal>
    </>
  );
}

describe("Modal", () => {
  it("is a named modal dialog and focuses its first control", async () => {
    render(<ModalHarness />);
    await userEvent.click(screen.getByText("Open"));
    expect(screen.getByRole("dialog", { name: "Rename" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByLabelText("Name")).toHaveFocus();
  });

  it("wraps Tab and Shift+Tab", async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);
    await user.click(screen.getByText("Open"));
    await user.tab({ shift: true });
    expect(screen.getByText("Close")).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText("Name")).toHaveFocus();
  });

  it("closes on Escape and returns focus to the opener", async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);
    await user.tab();
    await user.keyboard("{Enter}{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Open")).toHaveFocus();
  });
});

describe("Tabs", () => {
  const items = ["One", "Two", "Three"].map((label) => ({ id: label, label, content: `${label} panel` }));

  it("moves with arrows, Home and End, and wraps", async () => {
    const user = userEvent.setup();
    render(<Tabs label="Numbers" items={items} />);
    await user.tab();
    for (const [key, name] of [
      ["{ArrowRight}", "Two"],
      ["{End}", "Three"],
      ["{ArrowRight}", "One"],
      ["{ArrowLeft}", "Three"],
      ["{Home}", "One"],
    ] as const) {
      await user.keyboard(key);
      const tab = screen.getByRole("tab", { name });
      expect(tab).toHaveFocus();
      expect(tab).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("tabpanel")).toHaveTextContent(`${name} panel`);
    }
  });

  it("has one tab in the Tab order, then the panel", async () => {
    const user = userEvent.setup();
    render(<Tabs label="Numbers" items={items} />);
    await user.tab();
    await user.tab();
    expect(screen.getByRole("tabpanel")).toHaveFocus();
  });
});

describe("Disclosure", () => {
  it("toggles with Enter and Space", async () => {
    const user = userEvent.setup();
    render(<Disclosure label="More">Hidden text</Disclosure>);
    const button = screen.getByRole("button", { name: "More" });
    await user.tab();
    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden text")).toBeVisible();
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Hidden text")).not.toBeVisible();
  });
});
