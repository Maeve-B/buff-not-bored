import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StartScreen } from "@/components/setup/StartScreen";
import { saveConversationDraft } from "@/lib/actions/needs-conversation";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/actions/needs-conversation", () => ({ saveConversationDraft: vi.fn(async () => ({ ok: true })) }));

describe("Home's starting screen for a brand new user (S-015)", () => {
  it("offers the app's real goals, plus Circuits, and no unsupported days", async () => {
    render(<StartScreen />);
    expect(screen.getByText("What would feel good to be good at?")).toBeInTheDocument();
    for (const label of ["Get stronger", "Build muscle", "General fitness", "Circuits"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Get stronger" }));
    expect(screen.getByText("Days a week")).toBeInTheDocument();
    for (const n of ["2", "3", "4"]) expect(screen.getByRole("button", { name: n })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "5" })).not.toBeInTheDocument();
  });

  it("goes straight to Circuit, with no setup and no days picker, when Circuits is chosen", async () => {
    const user = userEvent.setup();
    render(<StartScreen />);
    await user.click(screen.getByRole("button", { name: "Circuits" }));
    expect(screen.queryByText("Days a week")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start Circuit" })).toHaveAttribute("href", "/circuit");
  });

  it("carries your goal and days into the existing setup, and says more questions follow", async () => {
    const user = userEvent.setup();
    render(<StartScreen />);
    await user.click(screen.getByRole("button", { name: "Build muscle" }));
    await user.click(screen.getByRole("button", { name: "3" }));
    const button = screen.getByRole("button", { name: "Build my programme" });
    expect(button).toBeEnabled();
    expect(screen.getByText(/we'll ask a few more quick questions/i)).toBeInTheDocument();
    await user.click(button);
    expect(saveConversationDraft).toHaveBeenCalledWith({
      answers: { goal: "hypertrophy", daysPerWeek: 3 },
      stepId: "emphasis",
      answered: ["goal"],
      paused: false,
    });
    expect(refresh).toHaveBeenCalled();
  });

  it("keeps Build my programme disabled until both a goal and a day count are picked", async () => {
    const user = userEvent.setup();
    render(<StartScreen />);
    expect(screen.getByRole("button", { name: "Build my programme" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "General fitness" }));
    expect(screen.getByRole("button", { name: "Build my programme" })).toBeDisabled();
  });
});
