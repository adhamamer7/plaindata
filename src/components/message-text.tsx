import { Fragment, type ReactNode } from "react";

/**
 * Renders the small set of formatting the AI is told to use: paragraphs,
 * "- " or "1. " lists, and **bold**. It is safe to call on half-finished text: a bold that
 * isn't closed yet shows as bold, so asterisks never flash on screen.
 */
export function MessageText({ text }: { text: string }) {
  return (
    <div className="space-y-3 break-words">
      {toBlocks(text).map((block, index) =>
        block.type === "p" ? (
          <p key={index} className="whitespace-pre-wrap">
            {renderBold(block.lines.join("\n"))}
          </p>
        ) : (
          <block.type
            key={index}
            className={`space-y-1 pl-5 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}
          >
            {block.lines.map((line, i) => (
              <li key={i}>{renderBold(line)}</li>
            ))}
          </block.type>
        ),
      )}
    </div>
  );
}

interface Block {
  type: "p" | "ul" | "ol";
  lines: string[];
}

function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let current: Block | undefined;
  for (const line of text.split("\n")) {
    if (line.trim() === "") {
      // A blank line ends a paragraph, but not a list with spaced-out items.
      if (current?.type === "p") current = undefined;
      continue;
    }
    const item = /^\s*(?:([-*•])|\d+[.)])\s+(.*)$/.exec(line);
    // A lone marker at the very end is a list item that has only just started.
    if (!item && /^\s*(?:[-*•]|\d+[.)])$/.test(line)) continue;
    const type = item ? (item[1] ? "ul" : "ol") : "p";
    if (current?.type !== type) {
      current = { type, lines: [] };
      blocks.push(current);
    }
    current.lines.push(item ? item[2] : line);
  }
  return blocks;
}

function renderBold(text: string): ReactNode {
  // Hide a single "*" at the end: it may be the first half of "**".
  return text
    .replace(/(^|[^*])\*$/, "$1")
    .split("**")
    .map((piece, i) =>
      i % 2 === 1 ? <strong key={i}>{piece}</strong> : <Fragment key={i}>{piece}</Fragment>,
    );
}
