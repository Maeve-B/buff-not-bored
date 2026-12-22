import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PRESET_PROGRAMME_1, presetSessionName } from "@buff-not-bored/domain";
import { HomeScreen } from "@/components/HomeScreen";
import { resumeConversation } from "@/lib/actions/needs-conversation";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/actions/needs-conversation", () => ({ resumeConversation: vi.fn(async () => undefined) }));

const firstSession = PRESET_PROGRAMME_1.sessions[0]!;

describe("Home screen — the primary entry point", () => {
  it("greets the user and asks what they're training today", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} />);
    expect(screen.getByText("What are you training today?")).toBeInTheDocument();
  });

  it("shows your actual active programme and the session due next, with a Start action", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} />);
    expect(screen.getByText("Your Programme")).toBeInTheDocument();
    expect(screen.getAllByText(PRESET_PROGRAMME_1.name).length).toBeGreaterThan(0);
    expect(screen.getByText(`Next: ${presetSessionName(firstSession)}`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /start/i })).toHaveAttribute("href", "/strength");
  });

  it("offers a manual Circuit vs Strength choice regardless of the programme", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} />);
    expect(screen.getByRole("link", { name: /circuit/i })).toHaveAttribute("href", "/circuit");
    expect(screen.getByRole("link", { name: "Strength" })).toHaveAttribute("href", "/strength");
  });

  it("hints that more workout types are coming, without a dead link", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} />);
    expect(screen.getByText(/more workout types/i)).toBeInTheDocument();
  });

  it("lists the user's active programme, linking through to Programmes", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} />);
    const programmesLink = screen.getByRole("link", { name: /see all your programmes/i });
    expect(within(programmesLink).getByText(PRESET_PROGRAMME_1.name)).toBeInTheDocument();
  });

  it("doesn't offer to build a new programme unless asked to", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} />);
    expect(screen.queryByRole("link", { name: /build a new programme/i })).not.toBeInTheDocument();
  });

  it("offers to build a new programme once you already have one, without implying the current one stops", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} offerNewProgramme />);
    expect(screen.getByRole("link", { name: /build a new programme/i })).toHaveAttribute("href", "/programme/new");
    expect(screen.getByText(/stays active until you accept a new one/)).toBeInTheDocument();
  });
});

describe("Home: carrying on with setup (S-015)", () => {
  it("offers to carry on where you stopped, and picks the conversation back up", async () => {
    const user = userEvent.setup();
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} setupPrompt={{ number: 5, of: 13 }} />);
    expect(screen.getByText("You stopped at question 5 of 13.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Carry on" }));
    expect(resumeConversation).toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();
  });

  it("shows no prompt once you're set up", () => {
    render(<HomeScreen programme={PRESET_PROGRAMME_1} nextSessionId={firstSession.id} />);
    expect(screen.queryByText(/Finish setting up/)).not.toBeInTheDocument();
  });
});
