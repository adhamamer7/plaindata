import type { Metadata } from "next";
import { DataLoader } from "@/components/data-loader";

export const metadata: Metadata = { title: "Your data" };

export default function DataPage() {
  return (
    <>
      <h1 className="text-4xl">Your data</h1>
      <p className="mt-4 max-w-prose text-muted">
        Load a CSV and check that it was read correctly. It stays in this browser.
      </p>
      <DataLoader />
    </>
  );
}
