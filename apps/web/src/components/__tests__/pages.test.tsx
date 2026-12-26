import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoraProvider } from "@/components/providers/memora-provider";
import ReviewPage from "@/app/review/page";
import VocabularyPage from "@/app/vocabulary/page";

function renderWithProvider(ui: React.ReactElement) {
  return render(<MemoraProvider>{ui}</MemoraProvider>);
}

describe("Memora interactive pages", () => {
  it("reveals flashcard answer and advances on rating", () => {
    renderWithProvider(<ReviewPage />);
    expect(screen.getByText("ephemeral")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /show answer/i }));
    expect(screen.getByRole("button", { name: /good/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /good/i }));
    expect(screen.getByText("ubiquitous")).toBeInTheDocument();
  });

  it("validates required fields in Add word modal", () => {
    renderWithProvider(<VocabularyPage />);
    fireEvent.click(screen.getByRole("button", { name: /add word/i }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: /^add word$/i }));
    expect(screen.getByText("Word is required.")).toBeInTheDocument();
    expect(
      screen.getByText("Definition or meaning is required.")
    ).toBeInTheDocument();
  });
});
