import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <h1 className="text-4xl">Ask your spreadsheet a question</h1>
      <p className="mt-4 max-w-prose text-lg text-muted">
        Load a CSV and ask about it in plain English. No formulas, no code.
      </p>
      <Link
        href="/data"
        className="mt-8 inline-block rounded-md bg-primary px-5 py-3 font-medium text-surface hover:bg-primary-dark"
      >
        Load a CSV
      </Link>
      <h2 className="mt-14 text-2xl">What happens to your file</h2>
      <p className="mt-3 max-w-prose text-muted">
        It stays in your browser. The AI receives totals and common values from each column, and
        only as many rows as you allow in{" "}
        <Link href="/settings" className="text-primary underline underline-offset-4">
          Settings
        </Link>
        .
      </p>
    </>
  );
}
