import type { Metadata } from "next";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl">Settings</h1>
      <p className="mt-4 text-muted">These settings are saved in this browser.</p>
      <SettingsForm />
    </main>
  );
}
