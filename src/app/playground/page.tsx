import type { Metadata } from "next";
import { PlaygroundDemo } from "../../../playground/demo";

export const metadata: Metadata = {
  title: "Component playground",
  robots: { index: false },
};

export default function PlaygroundPage() {
  return (
    <>
      <h1 className="text-4xl">Component playground</h1>
      <p className="mt-4 max-w-prose text-muted">
        A practice page, separate from the app. Try everything with the
        keyboard: Tab, Shift+Tab, Escape, Enter, Space, arrow keys, Home and End.
      </p>
      <PlaygroundDemo />
    </>
  );
}
