import type { Metadata } from "next";
import { HealthStatus } from "@/components/health-status";

export const metadata: Metadata = { title: "Service status" };

export default function HealthPage() {
  return (
    <>
      <h1 className="text-4xl">Service status</h1>
      <p className="mt-4 text-muted">
        Fetched from <code>/api/health</code> when this page opens.
      </p>
      <HealthStatus />
    </>
  );
}
