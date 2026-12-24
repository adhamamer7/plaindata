import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your data" };

export default function Page() {
  return (
    <>
      <h1 className="text-4xl">Your data</h1>
      <p className="mt-4 max-w-prose text-muted">Load a CSV here and check that it was read correctly.</p>
      <p className="mt-8 rounded-md border border-dashed border-field p-6 text-muted">
        This screen is a placeholder. It is being built next.
      </p>
    </>
  );
}
