import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState, Progress } from "@/components/ui/feedback";
import { Dialog } from "@/components/ui/dialog";

describe("UI primitives", () => {
  it("renders Button and triggers onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Start review</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Start review" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders Badge variants with text", () => {
    render(<Badge variant="mastered">Mastered</Badge>);
    expect(screen.getByText("Mastered")).toBeInTheDocument();
  });

  it("clamps Progress value safely", () => {
    render(<Progress value={140} />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "100");
  });

  it("renders EmptyState and ErrorState", () => {
    render(
      <>
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No words"
          description="Add a word to start."
        />
        <ErrorState description="Lookup failed." />
      </>
    );
    expect(screen.getByText("No words")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Lookup failed.");
  });

  it("renders Dialog when open and calls onClose on Escape", () => {
    const onClose = vi.fn();
    render(
      <Dialog open title="Edit word" onClose={onClose}>
        <p>Modal content</p>
      </Dialog>
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
