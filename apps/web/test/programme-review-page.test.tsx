import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ReviewProgrammePage from "@/app/programme/review/page";
import { generateProgrammeForReview } from "@/lib/actions/programme-review";

vi.mock("@/lib/actions/programme-review", () => ({
  generateProgrammeForReview: vi.fn(),
  getSwapCandidatesForReview: vi.fn(async () => ({ ok: true, candidates: [] })),
  acceptGeneratedProgramme: vi.fn(async () => ({ ok: true, programme: undefined })),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));

/** 2026-12-23 coordinator review: the pregnancy-blocked screen had no working link, and claimed to be "Generated" when nothing was. */
describe("Review programme page — pregnancy block (2026-12-23)", () => {
  it("shows a working link back to the fitness profile question, and no 'Generated' subtitle, when blocked", async () => {
    vi.mocked(generateProgrammeForReview).mockResolvedValueOnce({
      ok: false,
      error: "We'll point you to a doctor or a qualified pre/post-natal trainer instead of building a programme.",
      pregnancyBlocked: true,
    });

    render(await ReviewProgrammePage());

    expect(screen.getByText(/point you to a doctor/)).toBeInTheDocument();
    expect(screen.queryByText(/Generated from your fitness profile/)).not.toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Change your answer" });
    expect(link).toHaveAttribute("href", "/settings/needs");
  });

  it("shows the 'Generated' subtitle once a programme actually generates", async () => {
    vi.mocked(generateProgrammeForReview).mockResolvedValueOnce({
      ok: true,
      programme: {
        id: "p",
        name: "Programme",
        source: "generated",
        goal: "hypertrophy",
        explanations: [],
        sessions: [],
      },
    });

    render(await ReviewProgrammePage());

    expect(screen.getByText("Generated from your fitness profile")).toBeInTheDocument();
  });
});
