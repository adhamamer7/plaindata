import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ask" };

export default function Page() {
  return (
    <>
      <h1 className="text-4xl">Ask</h1>
      <p className="mt-4 max-w-prose text-muted">Ask questions about your file here and read the answer as it is written.</p>
      <p className="mt-8 rounded-md border border-dashed border-field p-6 text-muted">
        This screen is a placeholder. It is being built next.
      </p>
    </>
  );
}
