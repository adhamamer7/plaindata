"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import Link from "next/link";
import { type FormEvent, type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { type Dataset, parseCsv } from "@/lib/dataset";
import { saveDataset, useDataset } from "@/lib/dataset-store";
import { SAMPLE_CSV, SAMPLE_NAME } from "@/lib/sample";
import { loadSettings } from "@/lib/settings";
import { describeDataset } from "@/lib/summary";
import { useStickToBottom } from "@/lib/use-stick-to-bottom";
import { MessageText } from "./message-text";

const SUGGESTIONS = ["What is in this file?", "What stands out in the numbers?"];

export function Chat() {
  const dataset = useDataset();
  if (dataset === undefined) return <p className="mt-8 text-muted">Loading…</p>;
  if (dataset === null) return <NoFile />;
  return <Conversation dataset={dataset} />;
}

function NoFile() {
  function loadSample() {
    const result = parseCsv(SAMPLE_NAME, SAMPLE_CSV);
    if (result.ok) saveDataset(result.dataset);
  }
  return (
    <div className="mt-8 rounded-md border border-line bg-surface p-6">
      <p>There is no file to ask about yet.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href="/data"
          className="rounded-md border border-primary bg-primary px-4 py-2 font-medium text-surface hover:bg-primary-dark"
        >
          Load a CSV
        </Link>
        <button
          type="button"
          onClick={loadSample}
          className="rounded-md border border-primary px-4 py-2 font-medium text-primary hover:bg-tint"
        >
          Use sample data
        </button>
      </div>
    </div>
  );
}

function Conversation({ dataset }: { dataset: Dataset }) {
  // A finished answer always has a finish reason. Without one it timed out or was cut off.
  const [cutOff, setCutOff] = useState(false);
  const { messages, sendMessage, regenerate, stop, status, error } = useChat({
    onFinish: ({ finishReason }) => setCutOff(finishReason === undefined),
  });
  const [input, setInput] = useState("");
  const [stopped, setStopped] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { ref: scrollRef, pinned, jumpToLatest, scrollProps } = useStickToBottom(messages, status);

  const busy = status === "submitted" || status === "streaming";
  const last = messages.at(-1);
  // From the moment a question is sent until the first visible text of its answer.
  const thinking = busy && !(last?.role === "assistant" && getText(last));

  const failed = !busy && !stopped && (error !== undefined || cutOff);

  // Read at send time, so a change in Settings counts from the next question.
  function requestOptions() {
    const { displayName, answerLength, rowsShared } = loadSettings();
    return { body: { displayName, answerLength, context: describeDataset(dataset, rowsShared) } };
  }

  function ask(text: string) {
    if (busy || !text.trim()) return;
    setStopped(false);
    setCutOff(false);
    setInput("");
    jumpToLatest();
    inputRef.current?.focus();
    void sendMessage({ text: text.trim() }, requestOptions());
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) {
      setStopped(true);
      inputRef.current?.focus();
      void stop(); // the partial answer stays in `messages`
    } else {
      ask(input);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: Enter also confirms a word in Japanese, Chinese and Korean keyboards.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    ask(input); // does nothing while an answer is streaming, so Enter never stops one
  }

  return (
    <div className="mt-4 flex min-h-0 flex-1 flex-col">
      <p className="text-sm text-muted">
        Asking about <span className="font-medium text-ink break-all">{dataset.name}</span>.{" "}
        <Link href="/data" className="text-primary underline underline-offset-4">
          Change file
        </Link>
      </p>

      <div className="relative mt-3 min-h-0 flex-1">
        <div
          ref={scrollRef}
          {...scrollProps}
          role="region"
          aria-label="Conversation"
          tabIndex={0}
          className="h-full space-y-4 overflow-y-auto overscroll-contain rounded-md border border-line bg-surface p-4"
        >
          {messages.length === 0 && (
            <div>
              <p className="text-muted">Ask a question, or start with one of these:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                    className="rounded-full border border-primary px-4 py-2 text-left text-primary hover:bg-tint"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => {
            const text = getText(message);
            if (!text) return null;
            return message.role === "user" ? (
              <div key={message.id} className="ml-auto w-fit max-w-[85%] rounded-lg bg-primary px-4 py-3 text-surface">
                <span className="sr-only">You: </span>
                <p className="break-words whitespace-pre-wrap">{text}</p>
              </div>
            ) : (
              <AnswerBubble key={message.id}>
                <div className="animate-in fade-in-0 duration-200">
                  <MessageText text={text} />
                </div>
              </AnswerBubble>
            );
          })}

          {/* Same bubble, same place as the answer, so the first words replace the dots in one frame. */}
          {thinking && (
            <AnswerBubble>
              <span className="flex h-6 items-center gap-1" aria-hidden="true">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="size-2 animate-pulse rounded-full bg-primary"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </span>
            </AnswerBubble>
          )}

          {stopped && !busy && <p className="text-sm text-muted">You stopped this answer.</p>}

          {failed && (
            <div role="alert" className="rounded-md border border-danger p-4">
              <p className="text-danger">{describeError(error)}</p>
              <button
                type="button"
                onClick={() => {
                  setStopped(false);
                  setCutOff(false);
                  jumpToLatest();
                  void regenerate(requestOptions());
                }}
                className="mt-3 rounded-md border border-danger px-4 py-2 font-medium text-danger"
              >
                Try again
              </button>
              <details className="mt-4">
                <summary className="cursor-pointer font-medium">
                  See the totals PlainData calculated
                </summary>
                <pre className="mt-3 text-sm break-words whitespace-pre-wrap">
                  {describeDataset(dataset, 0)}
                </pre>
              </details>
            </div>
          )}
        </div>

        {!pinned && (
          <button
            type="button"
            onClick={jumpToLatest}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-primary bg-surface px-4 py-2 text-sm font-medium text-primary shadow-md hover:bg-tint"
          >
            Jump to latest
          </button>
        )}
      </div>

      {/* Announces progress once. Reading every token aloud would be unusable. */}
      <p role="status" className="sr-only">
        {thinking ? "Thinking" : busy ? "Writing the answer" : last?.role === "assistant" ? "Answer finished" : ""}
      </p>

      <form onSubmit={handleSubmit} className="mt-3 flex items-end gap-2">
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <textarea
          ref={inputRef}
          id="question"
          rows={1}
          maxLength={2000}
          enterKeyHint="send"
          placeholder="Ask about your file"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          className="field-sizing-content max-h-36 min-h-12 min-w-0 flex-1 resize-none rounded-md border border-field bg-surface px-3 py-2.5 text-base placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={!busy && !input.trim()}
          className="h-12 w-20 shrink-0 rounded-md border border-primary bg-primary font-medium text-surface hover:bg-primary-dark disabled:border-field disabled:bg-paper disabled:text-muted"
        >
          {busy ? "Stop" : "Send"}
        </button>
      </form>
    </div>
  );
}

function AnswerBubble({ children }: { children: ReactNode }) {
  return (
    <div className="w-fit max-w-[95%] rounded-lg bg-tint px-4 py-3">
      <span className="sr-only">PlainData: </span>
      {children}
    </div>
  );
}

/** Joins the text parts. Other part types, such as step markers, have nothing to show here. */
function getText(message: UIMessage): string {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("").trimStart();
}

/** Shows our own messages, and hides raw browser or hosting errors. */
function describeError(error: Error | undefined): string {
  if (!error) return "The AI took too long and the answer was cut off.";
  return error.message.startsWith("The AI ")
    ? error.message
    : "The answer didn't come through. Check your connection and try again.";
}
