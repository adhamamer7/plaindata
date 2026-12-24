import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { MAX_FILE_BYTES } from "@/lib/dataset";
import { saveDataset } from "@/lib/dataset-store";
import { DataLoader } from "./data-loader";

const csv = (text: string) => new File([text], "test.csv", { type: "text/csv" });
const upload = (file: File) => userEvent.upload(screen.getByLabelText("CSV file"), file);

beforeEach(() => {
  localStorage.clear();
  saveDataset(null);
});

describe("DataLoader", () => {
  it("previews a file and removes it again", async () => {
    render(<DataLoader />);
    await upload(csv("city,people\nCairo,10\nBerlin,4"));
    expect(await screen.findByRole("heading", { name: "test.csv" })).toBeInTheDocument();
    expect(screen.getByText(/2 rows,\s*2 columns/)).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Cairo" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remove file" }));
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("keeps the loaded file when the next one is bad", async () => {
    render(<DataLoader />);
    await upload(csv("a\n1"));
    await screen.findByRole("table");
    await upload(csv(""));
    expect(await screen.findByText("This file is empty.")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("shows the sample, moves focus to it and hides the button that loaded it", async () => {
    render(<DataLoader />);
    await userEvent.click(screen.getByRole("button", { name: "Use sample data" }));
    expect(screen.getByRole("heading", { name: "sample-sales.csv" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Use sample data" })).not.toBeInTheDocument();
  });

  it("refuses a file over the size limit", async () => {
    render(<DataLoader />);
    await upload(csv("x".repeat(MAX_FILE_BYTES + 1)));
    expect(await screen.findByText(/over 2 MB/)).toBeInTheDocument();
  });
});
