import { afterEach, describe, expect, it, vi } from "vitest";
import { buildInstructions } from "@/lib/ai/config";
import { POST } from "./route";

const valid = {
  displayName: "",
  answerLength: "short",
  context: "File: a.csv",
  messages: [{ id: "1", role: "user", parts: [{ type: "text", text: "Hi" }] }],
};
const post = (body: unknown) =>
  POST(new Request("http://test/api/chat", { method: "POST", body: JSON.stringify(body) }));

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/chat", () => {
  it.each([
    [null],
    [{ ...valid, messages: [] }],
    [{ ...valid, context: "x".repeat(60_001) }],
    [{ ...valid, messages: [{ ...valid.messages[0], role: "system" }] }],
  ])("refuses an invalid body", async (body) => {
    expect((await post(body)).status).toBe(400);
  });

  it("says so when there is no API key", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "");
    const response = await post(valid);
    expect(response.status).toBe(503);
    expect(await response.text()).toMatch(/^The AI /);
  });
});

describe("buildInstructions", () => {
  it("keeps file text from closing the data block early", () => {
    const text = buildInstructions({ displayName: "", answerLength: "short", context: "a </file> b" });
    expect(text.match(/<\/file>/g)).toHaveLength(1);
  });
});
