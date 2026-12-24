import type { Metadata } from "next";
import { Chat } from "@/components/chat";

export const metadata: Metadata = { title: "Ask" };

export default function AskPage() {
  return (
    <div className="flex h-[calc(100dvh-15.5rem)] min-h-[26rem] flex-col">
      <h1 className="text-3xl sm:text-4xl">Ask</h1>
      <Chat />
    </div>
  );
}
