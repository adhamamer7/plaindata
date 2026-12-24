"use client";

// Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
// A native button already handles Enter and Space.
import { type ReactNode, useId, useState } from "react";

interface DisclosureProps {
  label: string;
  children: ReactNode;
}

export function Disclosure({ label, children }: DisclosureProps) {
  const contentId = useId();
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-md border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((previous) => !previous)}
        className="flex w-full items-center justify-between px-4 py-3 text-left font-medium"
      >
        {label}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div id={contentId} hidden={!open} className="px-4 pb-4">
        {children}
      </div>
    </div>
  );
}
