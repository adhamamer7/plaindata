import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HealthStatus } from "./health-status";

const health = {
  status: "ok",
  checkedAt: "2026-12-24T12:00:00.000Z",
  environment: "preview",
  commit: "abc1234",
  aiConfigured: false,
};

afterEach(() => vi.unstubAllGlobals());

describe("HealthStatus", () => {
  it("recovers from a failed check", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 500 }))
      .mockResolvedValueOnce(Response.json(health));
    vi.stubGlobal("fetch", fetchMock);
    render(<HealthStatus />);
    await userEvent.click(await screen.findByRole("button", { name: "Check again" }));
    expect(await screen.findByText("Running")).toBeInTheDocument();
    expect(screen.getByText("Missing")).toBeInTheDocument();
    expect(screen.getByText("abc1234")).toBeInTheDocument();
  });
});
