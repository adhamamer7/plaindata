import {
  consumeStream,
  convertToModelMessages,
  createUIMessageStreamResponse,
  smoothStream,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { buildInstructions, getModel, MAX_HISTORY, MAX_OUTPUT_TOKENS, TIMEOUT } from "@/lib/ai/config";
import { settingsSchema } from "@/lib/settings";
import { MAX_CONTEXT_CHARS } from "@/lib/summary";

export const maxDuration = 60;

const requestSchema = settingsSchema.pick({ displayName: true, answerLength: true }).extend({
  context: z.string().min(1).max(MAX_CONTEXT_CHARS),
  messages: z
    .array(
      z.object({
        id: z.string(),
        role: z.enum(["user", "assistant"]),
        // Other part types, such as step markers, are dropped in toModelInput.
        parts: z.array(z.looseObject({ type: z.string(), text: z.string().max(20_000).optional() })),
      }),
    )
    .min(1)
    .max(200),
});

export async function POST(request: Request) {
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response("That request wasn't valid.", { status: 400 });

  const model = getModel();
  if (!model) {
    return new Response("The AI isn't set up yet: this server has no API key.", { status: 503 });
  }

  const { messages, ...rest } = body.data;
  const input = toModelInput(messages);
  if (input.length === 0) return new Response("Ask a question first.", { status: 400 });

  const result = streamText({
    model,
    instructions: buildInstructions(rest),
    messages: await convertToModelMessages(input),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    timeout: TIMEOUT,
    // Fast models send whole sentences at once. This passes them on word by word.
    experimental_transform: smoothStream({ delayInMs: 25 }),
    // Pressing Stop ends the model call too, so it stops costing tokens.
    abortSignal: request.signal,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      sendReasoning: false,
      onError: (error) => {
        console.error("Chat stream failed:", error);
        return "The AI service had a problem. Try again in a moment.";
      },
    }),
    consumeSseStream: consumeStream,
  });
}

/** Keeps text only, drops empty turns, and starts on a user message as the providers require. */
function toModelInput(messages: z.infer<typeof requestSchema>["messages"]): UIMessage[] {
  const recent = messages
    .map(({ id, role, parts }) => ({
      id,
      role,
      parts: parts.flatMap(({ type, text }) =>
        type === "text" && text?.trim() ? [{ type: "text" as const, text }] : [],
      ),
    }))
    .filter(({ parts }) => parts.length > 0)
    .slice(-MAX_HISTORY);
  const firstUser = recent.findIndex(({ role }) => role === "user");
  return firstUser === -1 ? [] : recent.slice(firstUser);
}
