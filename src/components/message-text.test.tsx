import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MessageText } from "./message-text";

const full = "Sales were **1,200**.\n\n- North: **700**\n- South: 500\n\nThat is all.";

describe("MessageText", () => {
  it("renders paragraphs, lists and bold", () => {
    const { container } = render(<MessageText text={full} />);
    expect(container.querySelectorAll("p")).toHaveLength(2);
    expect(container.querySelectorAll("li")).toHaveLength(2);
    expect(container.querySelector("strong")).toHaveTextContent("1,200");
  });

  it("never shows a stray asterisk or marker, whatever the stream has delivered so far", () => {
    for (let end = 1; end <= full.length; end++) {
      const { container, unmount } = render(<MessageText text={full.slice(0, end)} />);
      expect(container.textContent).not.toMatch(/\*|^-|-$/);
      unmount();
    }
  });

  it("shows HTML as text", () => {
    const { container } = render(<MessageText text="<img src=x onerror=alert(1)>" />);
    expect(container.querySelector("img")).toBeNull();
  });
});
