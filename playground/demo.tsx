"use client";

import { useState } from "react";
import { Disclosure } from "./disclosure";
import { Modal } from "./modal";
import { Button } from "./shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./shadcn/dialog";
import {
  Tabs as ShadcnTabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./shadcn/tabs";
import { Tabs } from "./tabs";

const FILE_TYPES = [
  { id: "csv", label: "CSV", content: "Plain text, one row per line." },
  { id: "xlsx", label: "Excel", content: "A workbook with sheets and formulas." },
  { id: "json", label: "JSON", content: "Nested data, mostly for programs." },
];

export function PlaygroundDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-10 space-y-14">
      <section aria-labelledby="hand" className="space-y-6">
        <h2 id="hand" className="text-2xl">From scratch</h2>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-md bg-primary px-4 py-2 font-medium text-surface hover:bg-primary-dark"
        >
          Open modal
        </button>
        <Modal open={open} onClose={() => setOpen(false)} title="Rename file">
          <label htmlFor="file-name" className="font-medium">File name</label>
          <input
            id="file-name"
            defaultValue="sales.csv"
            className="mt-2 block w-full rounded-md border border-field px-3 py-2"
          />
        </Modal>
        <Tabs label="File types" items={FILE_TYPES} />
        <Disclosure label="Which files work?">
          CSV files with a header row.
        </Disclosure>
      </section>

      <section aria-labelledby="shadcn" className="space-y-6">
        <h2 id="shadcn" className="text-2xl">shadcn/ui</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open shadcn dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Rename file</DialogTitle>
            <DialogDescription>This changes the name in PlainData only.</DialogDescription>
            <input
              aria-label="File name"
              defaultValue="sales.csv"
              className="rounded-md border border-field px-3 py-2"
            />
          </DialogContent>
        </Dialog>
        {/* shadcn's "muted" is a background colour, ours is a text colour. */}
        <div className="[--color-muted:var(--color-tint)]">
          <ShadcnTabs defaultValue="csv">
            <TabsList aria-label="File types, shadcn">
              {FILE_TYPES.map(({ id, label }) => (
                <TabsTrigger key={id} value={id} className="text-foreground">{label}</TabsTrigger>
              ))}
            </TabsList>
            {FILE_TYPES.map(({ id, content }) => (
              <TabsContent key={id} value={id} className="p-4">{content}</TabsContent>
            ))}
          </ShadcnTabs>
        </div>
      </section>
    </div>
  );
}
