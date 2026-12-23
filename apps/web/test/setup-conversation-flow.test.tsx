import { EXERCISES, PROFILE_STEP_IDS, programmeUniverse, type NeedsConversationDraft, type NeedsProfile, type StepId } from "@buff-not-bored/domain";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SetupConversation } from "@/components/setup/SetupConversation";
import { finishConversation, saveConversationDraft } from "@/lib/actions/needs-conversation";
import { WeightUnitProvider } from "@/lib/weight-unit";

vi.mock("@/lib/actions/needs-conversation", () => ({
  saveConversationDraft: vi.fn(async () => ({ ok: true })),
  finishConversation: vi.fn(async () => ({ ok: true })),
  recommendSessionLength: vi.fn(async () => ({ minutes: 60, reason: "Your longest planned session comes to about 60 minutes." })),
}));
const refresh = vi.fn();
const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push }) }));

const exercises = EXERCISES.map((e) => ({ id: e.id, name: e.name }));

beforeEach(() => {
  vi.mocked(saveConversationDraft).mockClear();
  vi.mocked(finishConversation).mockClear();
  refresh.mockClear();
});

type User = ReturnType<typeof userEvent.setup>;
const tap = (user: User, name: string | RegExp) => user.click(screen.getByRole("button", { name }));
const tick = (user: User, name: string) => user.click(screen.getByRole("checkbox", { name }));

/** Answers every fitness-profile question, up to (not including) emphasis. */
async function answerProfile(user: User) {
  await tap(user, "Get stronger");
  await tap(user, "Skip"); // name
  await tap(user, "Skip"); // age
  await tap(user, "Skip"); // gender
  await tap(user, "Skip"); // pregnancy status
  await tap(user, "A year or more");
  await tap(user, /^Free weights/);
  await tap(user, "Confident");
  expect(screen.getByText("Thanks! Sounds like you're advanced.")).toBeInTheDocument();
  await tap(user, "Carry on");
  await tap(user, "At home");
  for (const item of ["Squat rack", "Dumbbells"]) await tick(user, item);
  await tap(user, "Done");
  await tap(user, "Skip"); // heaviest dumbbell
  await tap(user, "Skip"); // limitations
  await tap(user, "Yes, pick some"); // avoid
  await user.type(screen.getByRole("searchbox", { name: "Search exercises" }), "lunge");
  await tick(user, "Lunges (Alternating)");
  await tap(user, "Done");
  await tap(user, "Skip"); // favourites
  await tap(user, "Skip"); // likes and dislikes
}

/** Answers every question up to the summary: the fitness profile, then the rest of the programme questions. */
async function answerAll(user: User) {
  await answerProfile(user);
  await tap(user, "Skip"); // emphasis
  for (const day of ["Mon", "Wed", "Fri"]) await tick(user, day);
  await tap(user, "Done");
  await tap(user, "60 minutes");
}

describe("The setup conversation on Home (S-015)", () => {
  it("asks one question at a time, with progress, and saves your place after each", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);
    expect(screen.getByText("Question 1 of 16")).toBeInTheDocument();
    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skip" })).not.toBeInTheDocument(); // the goal isn't optional

    await tap(user, "Get stronger");
    expect(screen.getByText("Question 2 of 16")).toBeInTheDocument();
    expect(saveConversationDraft).toHaveBeenLastCalledWith({ answers: { goal: "strength" }, stepId: "name", answered: ["goal"], paused: false });
  });

  it("keeps every answered question visible above the one on screen now, each with its own Change (2026-12-22, Maeve: 'reveal the next question')", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);

    await tap(user, "Get stronger");
    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument(); // the asked question, shown above the new one
    expect(screen.getByText("Get stronger")).toBeInTheDocument();
    expect(screen.getByText(/What should I call you\?/)).toBeInTheDocument();

    for (let i = 0; i < 4; i++) await tap(user, "Skip"); // name, age, gender, pregnancy status
    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument(); // still there
    expect(screen.getByText(/How long have you been training regularly\?/)).toBeInTheDocument();

    await tap(user, "A year or more");
    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument(); // still there
    expect(screen.getByText(/How long have you been training regularly\?/)).toBeInTheDocument();
    expect(screen.getByText("A year or more")).toBeInTheDocument();

    // Tapping an earlier answer's Change jumps straight back to it, without losing the later one.
    await user.click(screen.getAllByRole("button", { name: "Change" })[0]!);
    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument();
    await tap(user, "Build muscle");
    expect(screen.getByText("Build muscle")).toBeInTheDocument();
    expect(screen.getByText(/What should I call you\?/)).toBeInTheDocument();
  });

  it("only asks about a heaviest dumbbell if you have dumbbells", async () => {
    const user = userEvent.setup();
    const draft: NeedsConversationDraft = { answers: { daysPerWeek: 3 }, stepId: "equipment", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    await tap(user, "At home");
    await tick(user, "Dumbbells");
    await tap(user, "Done");
    expect(screen.getByText(/What's your heaviest dumbbell\?/)).toBeInTheDocument();
  });

  it("picking a fully-equipped gym answers equipment with everything the library knows, including dumbbells", async () => {
    const user = userEvent.setup();
    const draft: NeedsConversationDraft = { answers: { daysPerWeek: 3 }, stepId: "equipment", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    await tap(user, "Gym");
    expect(screen.getByText(/What's your heaviest dumbbell\?/)).toBeInTheDocument();
  });

  it("ticking specific days sets how many a week too, in one combined question (2026-12-23)", async () => {
    const user = userEvent.setup();
    const draft: NeedsConversationDraft = { answers: {}, stepId: "daysPerWeek", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    await tick(user, "Mon");
    await tick(user, "Wed");
    await tick(user, "Fri");
    await tap(user, "Done");
    expect(screen.getByText(/How long do you have for each session\?/)).toBeInTheDocument();
  });

  it("picking just a count, with no specific days ticked, leaves it flexible ('any days')", async () => {
    const user = userEvent.setup();
    const draft: NeedsConversationDraft = { answers: {}, stepId: "daysPerWeek", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    await tap(user, "4 days");
    await tap(user, "Done");
    expect(screen.getByText(/How long do you have for each session\?/)).toBeInTheDocument();
  });

  it("won't let you move on from the combined days question until something's picked", async () => {
    const draft: NeedsConversationDraft = { answers: {}, stepId: "daysPerWeek", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    expect(screen.getByRole("button", { name: "Done" })).toBeDisabled();
  });

  it("won't let you tick a 5th day, past the most a week the engine supports (/code-review, 2026-12-23)", async () => {
    const user = userEvent.setup();
    const draft: NeedsConversationDraft = { answers: {}, stepId: "daysPerWeek", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    for (const day of ["Mon", "Tue", "Wed", "Thu"]) await tick(user, day);
    expect(screen.getByRole("checkbox", { name: "Fri" })).toBeDisabled();
  });

  it("marks the moment the fitness profile ends and the programme questions begin, just once", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);
    await answerProfile(user);
    expect(screen.getByText("That's your fitness profile. Now let's build your programme.")).toBeInTheDocument();

    // Doesn't reappear on Back, or landing back on "emphasis" via the summary's "Change".
    await tap(user, "Back");
    expect(screen.queryByText("That's your fitness profile. Now let's build your programme.")).not.toBeInTheDocument();
    await tap(user, "Skip");
    expect(screen.queryByText("That's your fitness profile. Now let's build your programme.")).not.toBeInTheDocument();
  });

  it("ends on a summary you can change, then saves your training needs", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);
    await answerAll(user);

    expect(screen.getByText(/Here's what I've got/)).toBeInTheDocument();
    expect(screen.getByText("Lunges (Alternating)")).toBeInTheDocument();
    expect(screen.getByText("3 days (Mon, Wed, Fri)")).toBeInTheDocument();

    // Change one answer and come straight back to the summary.
    await user.click(screen.getAllByRole("button", { name: "Change" })[0]!);
    await tap(user, "Build muscle");
    expect(screen.getByText(/Here's what I've got/)).toBeInTheDocument();

    await tap(user, "Save");
    expect(finishConversation).toHaveBeenCalledWith(
      expect.objectContaining({ goal: "hypertrophy", daysPerWeek: 3, preferredDays: [1, 3, 5], avoidExerciseIds: ["lunges"], equipment: ["rack", "barbell", "dumbbells", "bodyweight"] }),
      expect.anything(),
    );
    expect(await screen.findByText("Saved. Your programme comes next.")).toBeInTheDocument();

    await tap(user, "Review your programme");
    expect(push).toHaveBeenCalledWith("/programme/review");
  });

  it("'Not now' keeps your place and hands back to Home", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);
    await tap(user, "Get stronger");
    await tap(user, "Not now");
    expect(saveConversationDraft).toHaveBeenLastCalledWith({ answers: { goal: "strength" }, stepId: "name", answered: ["goal"], paused: true });
    expect(refresh).toHaveBeenCalled();
  });

  it("picks up where you left off", () => {
    const draft: NeedsConversationDraft = { answers: { goal: "strength", daysPerWeek: 2 }, stepId: "sessionMinutes", answered: ["goal"], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    expect(screen.getByText(/How long do you have for each session\?/)).toBeInTheDocument();
    expect(screen.getByText("Question 16 of 16")).toBeInTheDocument();
  });

  it("'Recommend one for me' shows the reason and highlights a length, but doesn't answer the question until you tap one (2026-12-23)", async () => {
    const user = userEvent.setup();
    const draft: NeedsConversationDraft = { answers: { goal: "strength", daysPerWeek: 2 }, stepId: "sessionMinutes", answered: ["goal"], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} />);
    await tap(user, "Recommend one for me");
    expect(await screen.findByText("Your longest planned session comes to about 60 minutes.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "60 minutes" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/How long do you have for each session\?/)).toBeInTheDocument(); // hasn't moved on yet
    await tap(user, "60 minutes");
    expect(screen.getByText(/Here's what I've got/)).toBeInTheDocument();
  });

  it("goes back one question", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);
    await tap(user, "Get stronger");
    await tap(user, "Back");
    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Get stronger" })).toHaveAttribute("aria-pressed", "true");
  });

  it("asks a question that now applies after a change from the summary, then returns there", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);
    await answerAll(user);
    const changes = screen.getAllByRole("button", { name: "Change" });
    await user.click(changes[8]!); // Equipment
    await tick(user, "Bench");
    await tap(user, "Done");
    expect(screen.getByText(/Here's what I've got/)).toBeInTheDocument(); // no new question: straight back

    await user.click(screen.getAllByRole("button", { name: "Change" })[10]!); // Needs care
    await tick(user, "Knee");
    await tap(user, "Done");
    expect(screen.getByText(/Anything else I should know about that\?/)).toBeInTheDocument();
    await tap(user, "Skip");
    expect(screen.getByText(/Here's what I've got/)).toBeInTheDocument();
  });
});

describe("Building a new programme, reusing a saved fitness profile (2026-12-22)", () => {
  const savedProfile: NeedsProfile = {
    goal: "strength",
    trainingDuration: "over_a_year",
    trainingKind: "free_weights",
    techniqueConfidence: "confident",
    daysPerWeek: 3,
    preferredDays: [1, 3, 5],
    sessionMinutes: 60,
    equipment: ["barbell", "dumbbells"],
    limitations: [],
    avoidExerciseIds: [],
    favouriteExerciseIds: [],
    source: "form",
  };

  it("goes straight to the goal question, skipping every fitness-profile question", async () => {
    const user = userEvent.setup();
    const universe = programmeUniverse(savedProfile);
    const draft: NeedsConversationDraft = { answers: { ...savedProfile }, stepId: "goal", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} universe={universe} persistDraft={false} />);

    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Not now" })).not.toBeInTheDocument(); // a short, one-sitting run

    await tap(user, "Build muscle");
    expect(screen.getByText(/Anything you'd like extra focus on\?/)).toBeInTheDocument(); // not a fitness-profile question
    expect(saveConversationDraft).not.toHaveBeenCalled(); // doesn't touch the shared draft row
  });
});

describe("Heaviest dumbbell, shown in lb", () => {
  it("leaves a weight unchanged if you don't touch it, rather than drifting it by a rounding step", async () => {
    const user = userEvent.setup();
    // 22.5 kg displays as 49.5 lb (rounded), which converts back to 22.453 kg if re-derived
    // naively — a real, if small, drift every time the screen is simply revisited.
    const draft: NeedsConversationDraft = { answers: { equipment: ["dumbbells"], heaviestDumbbellKg: 22.5 }, stepId: "heaviestDumbbell", answered: [], paused: false };
    render(
      <WeightUnitProvider unit="lb">
        <SetupConversation initialDraft={draft} exercises={exercises} />
      </WeightUnitProvider>,
    );

    expect(screen.getByRole("spinbutton", { name: /Heaviest dumbbell/ })).toHaveValue(49.5);
    await tap(user, "Done");
    expect(saveConversationDraft).toHaveBeenLastCalledWith(expect.objectContaining({ answers: expect.objectContaining({ heaviestDumbbellKg: 22.5 }) }));
  });
});

describe("Typing an answer instead of tapping (2026-12-22, Maeve: 'reuse the input text for the program build')", () => {
  it("reads one typed message as several answers at once, and moves straight to the next one it still can't answer", async () => {
    const user = userEvent.setup();
    render(<SetupConversation initialDraft={undefined} exercises={exercises} />);

    await user.type(screen.getByRole("textbox", { name: "Or say it your way" }), "I want to get stronger, 3 days a week, dumbbells");
    await user.click(screen.getByRole("button", { name: "Tell me" }));

    // Goal is answered and shown above, same as tapping a chip would — training duration isn't
    // something free text ever guesses, so that's where it stops (at the next question, "name").
    expect(screen.getByText(/What's your main goal right now\?/)).toBeInTheDocument();
    expect(screen.getByText("Get stronger")).toBeInTheDocument();
    expect(screen.getByText(/What should I call you\?/)).toBeInTheDocument();
    expect(saveConversationDraft).toHaveBeenLastCalledWith(
      expect.objectContaining({ stepId: "name", answered: ["goal"], answers: expect.objectContaining({ goal: "strength", daysPerWeek: 3, equipment: ["dumbbells"] }) }),
    );

    // The days a week and equipment it also understood show up pre-filled once you reach them.
    for (let i = 0; i < 4; i++) await tap(user, "Skip"); // name, age, gender, pregnancy status
    await tap(user, "A year or more");
    await tap(user, /^Free weights/);
    await tap(user, "Confident");
    await tap(user, "Carry on");
    expect(screen.getByRole("checkbox", { name: "Dumbbells" })).toBeChecked();
  });

  it("never reads a programme answer out of free text on a profile-only run (2026-12-22, /code-review)", async () => {
    const user = userEvent.setup();
    const universe: readonly StepId[] = [...PROFILE_STEP_IDS, "summary"];
    const draft: NeedsConversationDraft = { answers: {}, stepId: "equipment", answered: [], paused: false };
    render(<SetupConversation initialDraft={draft} exercises={exercises} universe={universe} persistDraft={false} />);

    // "dumbbells" is a fitness-profile answer this screen does ask; "3 days a week" is a
    // programme answer it never does — only the first should take.
    await user.type(screen.getByRole("textbox", { name: "Or say it your way" }), "dumbbells, 3 days a week");
    await user.click(screen.getByRole("button", { name: "Tell me" }));

    expect(screen.getByText("Dumbbells")).toBeInTheDocument(); // the in-universe answer took, shown above
    expect(screen.queryByText(/days a week/i)).not.toBeInTheDocument(); // never asked, never shown, never saved
  });
});
