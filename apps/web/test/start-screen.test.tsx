import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StartScreen } from "@/components/setup/StartScreen";
import { saveConversationDraft } from "@/lib/actions/needs-conversation";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/actions/needs-conversation", () => ({ saveConversationDraft: vi.fn(async () => ({ ok: true })) }));

const EXERCISES = [{ id: "push-ups", name: "Push-Ups" }];

beforeEach(() => {
  refresh.mockClear();
  vi.mocked(saveConversationDraft).mockClear();
});

describe("Home's starting screen for a brand new user (S-015)", () => {
  it("offers the screenshot's goal chips, plus Circuits, and no unsupported days", async () => {
    render(<StartScreen exercises={EXERCISES} />);
    expect(screen.getByText("What would feel good to be good at?")).toBeInTheDocument();
    for (const label of ["My first pull-up", "Feel stronger", "Ease back in", "Just less bored"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Feel stronger" }));
    expect(screen.getByText("Days a week")).toBeInTheDocument();
    for (const n of ["2", "3", "4"]) expect(screen.getByRole("button", { name: n })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "5" })).not.toBeInTheDocument();
  });

  it("goes straight to Circuit, with no setup and no days picker, when 'Just less bored' is chosen", async () => {
    const user = userEvent.setup();
    render(<StartScreen exercises={EXERCISES} />);
    await user.click(screen.getByRole("button", { name: "Just less bored" }));
    expect(screen.queryByText("Days a week")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start Circuit" })).toHaveAttribute("href", "/circuit");
  });

  it("carries your goal, emphasis and days into the existing setup, and says more questions follow", async () => {
    const user = userEvent.setup();
    render(<StartScreen exercises={EXERCISES} />);
    await user.click(screen.getByRole("button", { name: "My first pull-up" }));
    await user.click(screen.getByRole("button", { name: "3" }));
    const button = screen.getByRole("button", { name: "Build my programme" });
    expect(button).toBeEnabled();
    expect(screen.getByText(/we'll ask a few more quick questions/i)).toBeInTheDocument();
    await user.click(button);
    expect(saveConversationDraft).toHaveBeenCalledWith({
      answers: { goal: "strength", emphasis: "pull_up", daysPerWeek: 3 },
      stepId: "emphasis",
      answered: ["goal"],
      paused: false,
    });
    expect(refresh).toHaveBeenCalled();
  });

  it("doesn't offer Build my programme until a goal chip is picked, and keeps it disabled until days are too", async () => {
    const user = userEvent.setup();
    render(<StartScreen exercises={EXERCISES} />);
    expect(screen.queryByRole("button", { name: "Build my programme" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ease back in" }));
    expect(screen.getByRole("button", { name: "Build my programme" })).toBeDisabled();
  });

  it("says it your way: shows what it understood, and never starts the conversation without you continuing", async () => {
    const user = userEvent.setup();
    render(<StartScreen exercises={EXERCISES} />);
    await user.type(screen.getByPlaceholderText(/three days a week/i), "Three days a week, dumbbells, absolutely no push ups");
    await user.click(screen.getByRole("button", { name: "What did you catch?" }));
    expect(screen.getByText("Here's what we caught:")).toBeInTheDocument();
    expect(screen.getByText("3 days a week")).toBeInTheDocument();
    expect(screen.getByText("Equipment: dumbbells")).toBeInTheDocument();
    expect(screen.getByText("Avoid: push ups")).toBeInTheDocument();
    expect(saveConversationDraft).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(saveConversationDraft).toHaveBeenCalledWith({
      answers: { daysPerWeek: 3, equipment: ["dumbbells"], avoidExerciseIds: ["push-ups"] },
      stepId: "goal",
      answered: [],
      paused: false,
    });
    expect(refresh).toHaveBeenCalled();
  });

  it("says it your way: when nothing is recognised, still lets you carry on into the usual questions", async () => {
    const user = userEvent.setup();
    render(<StartScreen exercises={EXERCISES} />);
    await user.type(screen.getByPlaceholderText(/three days a week/i), "hello there");
    await user.click(screen.getByRole("button", { name: "What did you catch?" }));
    expect(screen.getByText(/didn't catch anything specific/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(saveConversationDraft).toHaveBeenCalledWith({ answers: {}, stepId: "goal", answered: [], paused: false });
  });
});
