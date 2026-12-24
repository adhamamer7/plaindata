import { connection } from "next/server";
import { aiProvider } from "@/lib/ai/env";

export async function GET() {
  await connection(); // run on every request, never at build time
  return Response.json({
    status: "ok",
    checkedAt: new Date().toISOString(),
    environment: process.env.VERCEL_ENV ?? "local",
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    aiConfigured: aiProvider() !== null, // yes or no only, never the key
  });
}
