import "server-only";

/**
 * Which AI provider has a key on this server. Claude comes first when both do.
 * An empty value in the hosting dashboard counts as no key.
 */
export function aiProvider(): "anthropic" | "google" | null {
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return "google";
  return null;
}
