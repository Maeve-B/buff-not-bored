import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BuildNewProgrammePage from "@/app/programme/new/page";
import { loadSetupState, resumeConversation } from "@/lib/actions/needs-conversation";

vi.mock("@/lib/actions/needs-conversation", () => ({
  loadSetupState: vi.fn(),
  resumeConversation: vi.fn(async () => undefined),
  saveConversationDraft: vi.fn(async () => ({ ok: true })),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

/**
 * The "Build a new programme" route for someone who already has one
 * (S-020/S-021). Unlike root Home, this route can't gate on `!hasProfile`
 * to decide whether to hand off to the question-by-question setup — it has
 * to check for the draft itself. Without that check, saving a draft here
 * left the Start screen showing forever (the reported "stuck on Starting…"
 * bug, 2026-12-22).
 */
describe("Build a new programme (/programme/new), once you already have one", () => {
  it("shows the Start screen when there's no draft yet", async () => {
    vi.mocked(loadSetupState).mockResolvedValue({ hasProfile: true, draft: undefined });
    render(await BuildNewProgrammePage());
    expect(screen.getByText("What would feel good to be good at?")).toBeInTheDocument();
  });

  it("hands off to the question-by-question setup once a draft exists, even though you already have a programme", async () => {
    vi.mocked(loadSetupState).mockResolvedValue({
      hasProfile: true,
      draft: { answers: { goal: "strength", daysPerWeek: 3 }, stepId: "emphasis", answered: ["goal"], paused: false },
    });
    render(await BuildNewProgrammePage());
    expect(screen.getByText(/extra focus/i)).toBeInTheDocument();
    expect(screen.queryByText("What would feel good to be good at?")).not.toBeInTheDocument();
  });

  it("picks a paused draft straight back up, rather than leaving you stuck or bouncing you back to Home with no way to resume", async () => {
    vi.mocked(loadSetupState).mockResolvedValue({
      hasProfile: true,
      draft: { answers: {}, stepId: "emphasis", answered: ["goal"], paused: true },
    });
    render(await BuildNewProgrammePage());
    expect(resumeConversation).toHaveBeenCalled();
    expect(screen.getByText(/extra focus/i)).toBeInTheDocument();
  });
});
