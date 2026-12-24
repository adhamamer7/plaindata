import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveDataset } from "@/lib/dataset-store";
import { saveSettings, DEFAULT_SETTINGS } from "@/lib/settings";
import { Chat } from "./chat";

const encoder = new TextEncoder();
const event = (data: object) => encoder.encode(`data: ${JSON.stringify(data)}\n\n`);

/** A fake /api/chat whose answer the test writes piece by piece. */
function fakeServer() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const bodies: { context: string; answerLength: string; messages: unknown[] }[] = [];
  let signal: AbortSignal | null | undefined;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      signal = init.signal;
      const stream = new ReadableStream<Uint8Array>({ start: (c) => void (controller = c) });
      init.signal?.addEventListener("abort", () =>
        controller.error(new DOMException("Aborted", "AbortError")),
      );
      return new Response(stream, { headers: { "content-type": "text/event-stream" } });
    }),
  );
  return {
    bodies,
    aborted: () => signal?.aborted,
    start: () => {
      controller.enqueue(event({ type: "start" }));
      controller.enqueue(event({ type: "text-start", id: "t" }));
    },
    write: (delta: string) => controller.enqueue(event({ type: "text-delta", id: "t", delta })),
    finish: () => {
      controller.enqueue(event({ type: "text-end", id: "t" }));
      controller.enqueue(event({ type: "finish", finishReason: "stop" }));
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  };
}

const dataset = { name: "sales.csv", columns: ["region", "sales"], rows: [["North", "10"], ["South", "5"]] };

beforeEach(() => {
  localStorage.clear();
  saveDataset(dataset);
});
afterEach(() => vi.unstubAllGlobals());

describe("Chat", () => {
  it("offers sample data when no file is loaded", async () => {
    saveDataset(null);
    render(<Chat />);
    await userEvent.click(screen.getByRole("button", { name: "Use sample data" }));
    expect(screen.getByText("sample-sales.csv")).toBeInTheDocument();
  });

  it("streams an answer and keeps the conversation for the next question", async () => {
    const server = fakeServer();
    saveSettings({ ...DEFAULT_SETTINGS, answerLength: "detailed", rowsShared: 1 });
    render(<Chat />);
    const box = screen.getByLabelText("Your question");
    await userEvent.type(box, "Total sales?{Enter}");
    await screen.findByText("Thinking");

    server.start();
    server.write("Sales were ");
    await screen.findByText("Sales were");
    server.write("**15**.");
    expect(await screen.findByText("15")).toBeInTheDocument();
    server.finish();
    await screen.findByText("Answer finished");
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();

    await userEvent.type(box, "And North?{Enter}");
    await waitFor(() => expect(server.bodies).toHaveLength(2));
    expect(server.bodies[0].answerLength).toBe("detailed");
    expect(server.bodies[0].context).toContain("FIRST 1 OF 2 ROWS");
    expect(server.bodies[1].messages).toHaveLength(3);
  });

  it("keeps the partial answer after Stop, then sends again", async () => {
    const server = fakeServer();
    render(<Chat />);
    const box = screen.getByLabelText("Your question");
    await userEvent.type(box, "Hi{Enter}");
    await screen.findByText("Thinking");
    server.start();
    server.write("Half an");
    await screen.findByText("Half an");
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));

    expect(await screen.findByText("You stopped this answer.")).toBeInTheDocument();
    expect(server.aborted()).toBe(true);
    expect(screen.getByText("Half an")).toBeInTheDocument();
    await userEvent.type(box, "Again{Enter}");
    await waitFor(() => expect(server.bodies).toHaveLength(2));
  });

  it("shows a clear error, a retry and the calculated totals when the AI is down", async () => {
    const fetchMock = vi.fn(async () => new Response("The AI isn't set up yet.", { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<Chat />);
    await userEvent.type(screen.getByLabelText("Your question"), "Hi{Enter}");
    expect(await screen.findByText("The AI isn't set up yet.")).toBeInTheDocument();
    expect(screen.getByText(/sum 15, average 7.5/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("says so when the connection closes without an answer", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { headers: { "content-type": "text/event-stream" } })));
    render(<Chat />);
    await userEvent.type(screen.getByLabelText("Your question"), "Hi{Enter}");
    expect(await screen.findByText(/took too long/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("hides raw server errors", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>504</html>", { status: 504 })));
    render(<Chat />);
    await userEvent.type(screen.getByLabelText("Your question"), "Hi{Enter}");
    expect(await screen.findByText(/didn't come through/)).toBeInTheDocument();
    expect(screen.queryByText(/504/)).not.toBeInTheDocument();
  });
});
