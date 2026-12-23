"use client";

/**
 * The setup conversation on Home (S-015, D-018): your training needs, one
 * question at a time. Proposed, not designed: a plain working skeleton for
 * the design-first Home and onboarding screens. The script — order, which
 * questions apply, and every check — is the domain's (needs-conversation.ts).
 * Your place is saved after every step (D-020), so you can carry on later.
 */

import {
  afterAnswer,
  applicableSteps,
  checkStepAnswer,
  conversationStep,
  displayWeightStep,
  EMPHASES,
  experienceFrom,
  GENDERS,
  GYM_EQUIPMENT,
  JOINT_STRESS_TAGS,
  MAX_AGE,
  MAX_DAYS_PER_WEEK,
  MIN_AGE,
  MIN_DAYS_PER_WEEK,
  NEEDS_GOALS,
  nextStepId,
  parseDisplayedWeight,
  parseFreeTextSetup,
  PREGNANCY_STATUSES,
  previousStepId,
  questionProgress,
  SESSION_MINUTE_CHOICES,
  skipStep,
  STEP_IDS,
  stepForField,
  TECHNIQUE_CONFIDENCE,
  toDisplayWeight,
  TRAINING_DURATIONS,
  TRAINING_KINDS,
  type GymEquipment,
  type JointStressTag,
  type NeedsAnswers,
  type NeedsConversationDraft,
  type NeedsProfileIssue,
  type SessionMinutesRecommendation,
  type StepId,
  type StepKind,
  type TrainingStatus,
  type Weekday,
} from "@buff-not-bored/domain";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { finishConversation, recommendSessionLength, saveConversationDraft } from "@/lib/actions/needs-conversation";
import { STEP_NAMES, STEP_QUESTIONS } from "@/lib/needs-conversation-copy";
import {
  DURATION_LABELS,
  EMPHASIS_LABELS,
  EQUIPMENT_LABELS,
  GENDER_LABELS,
  GOAL_LABELS,
  KIND_LABELS,
  LIMITATION_LABELS,
  PREGNANCY_STATUS_LABELS,
  TECHNIQUE_LABELS,
  WEEKDAY_LABELS,
} from "@/lib/needs-labels";
import { useWeightUnit } from "@/lib/weight-unit";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

type Exercises = { id: string; name: string }[];

const DAY_CHOICES = Array.from({ length: MAX_DAYS_PER_WEEK - MIN_DAYS_PER_WEEK + 1 }, (_, i) => MIN_DAYS_PER_WEEK + i);

/** Step kinds where typing free text adds anything over the options already on screen — not the result/summary screens, and not the ones that are already a text box. */
const FREE_TEXT_STEP_KINDS = new Set<StepKind>(["single", "multi", "days", "number", "exercises"]);

/** The options for each single-choice question, as [value, label]. */
function singleOptions(id: StepId): [string | number, string][] {
  switch (id) {
    case "goal":
      return NEEDS_GOALS.map((v) => [v, GOAL_LABELS[v]]);
    case "emphasis":
      return EMPHASES.map((v) => [v, EMPHASIS_LABELS[v]]);
    case "gender":
      return GENDERS.map((v) => [v, GENDER_LABELS[v]]);
    case "pregnancyStatus":
      return PREGNANCY_STATUSES.map((v) => [v, PREGNANCY_STATUS_LABELS[v]]);
    case "trainingDuration":
      return TRAINING_DURATIONS.map((v) => [v, DURATION_LABELS[v]]);
    case "trainingKind":
      return TRAINING_KINDS.map((v) => [v, KIND_LABELS[v]]);
    case "techniqueConfidence":
      return TECHNIQUE_CONFIDENCE.map((v) => [v, TECHNIQUE_LABELS[v]]);
    case "daysPerWeek":
      return DAY_CHOICES.map((v) => [v, `${v} days`]);
    case "sessionMinutes":
      return SESSION_MINUTE_CHOICES.map((v) => [v, `${v} minutes`]);
    default:
      return [];
  }
}

/** Your answer to a question, in words, for the summary. */
function describeAnswer(id: StepId, answers: NeedsAnswers, exercises: Exercises, unit: "kg" | "lb"): string {
  const names = (ids: string[] = []) => ids.map((x) => exercises.find((e) => e.id === x)?.name ?? x).join(", ") || "None";
  switch (id) {
    case "goal":
      return answers.goal ? GOAL_LABELS[answers.goal] : "—";
    case "emphasis":
      return answers.emphasis ? EMPHASIS_LABELS[answers.emphasis] : "None";
    case "name":
      return answers.name || "None given";
    case "age":
      return answers.age !== undefined ? String(answers.age) : "Not given";
    case "gender":
      return answers.gender ? GENDER_LABELS[answers.gender] : "Not given";
    case "pregnancyStatus":
      return answers.pregnancyStatus ? PREGNANCY_STATUS_LABELS[answers.pregnancyStatus] : "Neither";
    case "trainingDuration":
      return answers.trainingDuration ? DURATION_LABELS[answers.trainingDuration] : "—";
    case "trainingKind":
      return answers.trainingKind ? KIND_LABELS[answers.trainingKind] : "—";
    case "techniqueConfidence":
      return answers.techniqueConfidence ? TECHNIQUE_LABELS[answers.techniqueConfidence] : "—";
    case "daysPerWeek": {
      if (!answers.daysPerWeek) return "—";
      const specific = answers.preferredDays?.length ? ` (${answers.preferredDays.map((d) => WEEKDAY_LABELS[d - 1]).join(", ")})` : "";
      return `${answers.daysPerWeek} days${specific}`;
    }
    case "sessionMinutes":
      return answers.sessionMinutes ? `${answers.sessionMinutes} minutes` : "—";
    case "equipment":
      if (!answers.equipment?.length) return "—";
      return GYM_EQUIPMENT.every((item) => answers.equipment!.includes(item)) ? "Gym (fully equipped)" : answers.equipment.map((x) => EQUIPMENT_LABELS[x]).join(", ");
    case "heaviestDumbbell":
      return answers.heaviestDumbbellKg !== undefined ? `${toDisplayWeight(answers.heaviestDumbbellKg, unit)}${unit}` : "Not given";
    case "limitations":
      return answers.limitations?.map((x) => LIMITATION_LABELS[x]).join(", ") || "None";
    case "limitationNote":
      return answers.limitationNote || "None";
    case "avoid":
      return names(answers.avoidExerciseIds);
    case "favourites":
      return names(answers.favouriteExerciseIds);
    case "likesDislikes":
      return answers.likesDislikes || "None";
    default:
      return "";
  }
}

/** The question as asked, for the transcript and the active card alike. */
function questionText(id: StepId, answers: NeedsAnswers): string {
  return id === "experience" ? experienceMessage(answers) : STEP_QUESTIONS[id];
}

function toggle<T>(list: T[] = [], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/** What the "Saved" screen says, and where it offers to go next. */
export interface SavedScreenCopy {
  message: string;
  note: string;
  cta: { label: string; href: string };
}

const ONBOARDING_SAVED_SCREEN: SavedScreenCopy = {
  message: "Saved. Your programme comes next.",
  note: "You can change any answer in Settings → Your fitness profile.",
  cta: { label: "Review your programme", href: "/programme/review" },
};

export function SetupConversation({
  initialDraft,
  exercises,
  universe = STEP_IDS,
  persistDraft = true,
  savedScreen = ONBOARDING_SAVED_SCREEN,
  startAtReview = false,
}: {
  initialDraft: NeedsConversationDraft | undefined;
  exercises: Exercises;
  /** Which questions are in play — the full list (onboarding), or just one of the two separate lists. */
  universe?: readonly StepId[];
  /** Whether this run keeps its place between visits ("Not now" / resuming). Off for a short, one-sitting edit. */
  persistDraft?: boolean;
  savedScreen?: SavedScreenCopy;
  /**
   * Opens already on the review list, every answer in `universe` shown and
   * editable straight away, instead of stepping through them one by one
   * (Maeve, 2026-12-22: Settings' "Your fitness profile" "should open on the
   * saved answers, each editable on its own", not restart at question one).
   * For editing already-confirmed answers, not for a fresh run.
   */
  startAtReview?: boolean;
}) {
  const router = useRouter();
  const unit = useWeightUnit();
  const exerciseIds = useMemo(() => new Set(exercises.map((e) => e.id)), [exercises]);
  const reviewStepIds = useMemo(() => universe.filter((id) => conversationStep(id).field !== undefined), [universe]);

  const [answers, setAnswers] = useState<NeedsAnswers>(initialDraft?.answers ?? {});
  const [stepId, setStepId] = useState<StepId>(startAtReview ? "summary" : (initialDraft?.stepId ?? universe[0]!));
  const [answered, setAnswered] = useState<StepId[]>(startAtReview ? [...reviewStepIds, "summary"] : (initialDraft?.answered ?? []));
  const [issues, setIssues] = useState<NeedsProfileIssue[]>([]);
  const [saveNote, setSaveNote] = useState<string | undefined>(undefined);
  const [finishing, setFinishing] = useState(false);
  const [done, setDone] = useState(false);
  // Shown once, stepping forward from the fitness profile into the
  // programme questions in one sitting (Maeve, 2026-12-22: "make it clear
  // where the profile ends and the programme begins") — set only on the
  // forward step that crosses it, in moveOn, so Back or a summary "Change"
  // landing back on the same step never re-shows it.
  const [justFinishedProfile, setJustFinishedProfile] = useState(false);
  const [freeText, setFreeText] = useState("");

  // What you opened this edit with — so Settings' "Save" can stay off until you've
  // actually changed something (2026-12-22, coordinator: "'Save' when nothing has
  // changed" doesn't fit next to a screen that only opens on what's already saved).
  const openedWithAnswers = useRef(initialDraft?.answers ?? {});
  const hasChanges = JSON.stringify(answers) !== JSON.stringify(openedWithAnswers.current);

  const step = conversationStep(stepId);
  const progress = questionProgress(stepId, answers, universe);

  // Every question already answered this sitting, in order, excluding the one
  // on screen now — shown above it so earlier answers stay visible as you go,
  // each with its own "Change" (Maeve, 2026-12-22: "each question should
  // appear on the screen... then reveal the next question", go back and
  // skip/change any of them).
  const transcript = applicableSteps(answers, universe).filter((s) => s.field !== undefined && s.id !== stepId && answered.includes(s.id));

  // Each question (and the final "Saved" screen) starts at the top, so a long
  // summary scrolled down doesn't leave a short screen after it out of view.
  useEffect(() => {
    window.scrollTo(0, 0);
    setFreeText("");
  }, [stepId, done]);

  // Place-saves run one after another, so an older one can never land after a newer one (or after Save).
  const saving = useRef<Promise<unknown>>(Promise.resolve());

  // Shows the "that's your profile done" banner the first time it's crossed, never again in this
  // sitting — otherwise going Back into the profile and forward again would show it a second time.
  const shownProfileDone = useRef(false);

  /** Saves your place; a failure is noted, never blocks you. Skipped for a run that doesn't keep its place. */
  function keepPlace(draft: NeedsConversationDraft) {
    if (!persistDraft) return;
    saving.current = saving.current.then(() =>
      saveConversationDraft(draft).then((result) => setSaveNote(result.ok ? undefined : "I couldn't save your place just now.")),
    );
  }

  /** Moves on with these answers (after a check), to the next question or back to the summary. */
  function moveOn(next: NeedsAnswers, from: StepId = stepId) {
    const problems = checkStepAnswer(from, next, exerciseIds);
    setAnswers(next);
    if (problems.length > 0) {
      setIssues(problems);
      return;
    }
    setIssues([]);
    const target = afterAnswer(from, answers, next, answered, universe);
    const passed = answered.includes(from) ? answered : [...answered, from];
    const nowAnswered = target === "summary" && !passed.includes("summary") ? [...passed, "summary" as StepId] : passed;
    setAnswered(nowAnswered);
    const crossingIntoProgramme = conversationStep(from).section === "profile" && conversationStep(target).section === "programme";
    if (crossingIntoProgramme && !shownProfileDone.current) {
      shownProfileDone.current = true;
      setJustFinishedProfile(true);
    } else {
      setJustFinishedProfile(false);
    }
    setStepId(target);
    keepPlace({ answers: next, stepId: target, answered: nowAnswered, paused: false });
  }

  /**
   * Typed free text (Maeve, 2026-12-22: "reuse the input text for the
   * program build" — treat it like a chat), read by the same parser as the
   * Start screen's "Or say it your way", no outside AI. One message can
   * answer several questions at once; it walks forward from here, marking
   * each question free text just filled as answered, and stops at the
   * first one it still can't answer — nothing is skipped silently, since
   * every filled question still shows above, with its own Change.
   */
  function applyFreeText() {
    const text = freeText.trim();
    if (text.length === 0) return;
    const result = parseFreeTextSetup(text, exercises);
    // Only ever a field this run actually asks — never, say, a day count free
    // text happened to mention leaking into a profile-only edit that has no
    // business touching your programme's days a week.
    const inUniverse = new Set(universe.map((id) => conversationStep(id).field).filter((field): field is keyof NeedsAnswers => field !== undefined));
    const understood = Object.fromEntries(Object.entries(result.answers).filter(([field]) => inUniverse.has(field as keyof NeedsAnswers))) as NeedsAnswers;
    if (Object.keys(understood).length === 0) return;
    const merged: NeedsAnswers = { ...answers, ...understood };

    function hasValue(id: StepId): boolean {
      const field = conversationStep(id).field;
      if (!field) return false;
      const value = (merged as Record<string, unknown>)[field];
      return value !== undefined && !(Array.isArray(value) && value.length === 0);
    }

    let cursor: StepId = stepId;
    let nowAnswered = answered;
    while (hasValue(cursor)) {
      if (!nowAnswered.includes(cursor)) nowAnswered = [...nowAnswered, cursor];
      const next = nextStepId(cursor, merged, universe);
      if (next === cursor) break;
      cursor = next;
    }
    if (cursor === "summary" && !nowAnswered.includes("summary")) nowAnswered = [...nowAnswered, "summary"];

    const crossingIntoProgramme = conversationStep(stepId).section === "profile" && conversationStep(cursor).section === "programme";
    if (crossingIntoProgramme && !shownProfileDone.current) {
      shownProfileDone.current = true;
      setJustFinishedProfile(true);
    } else if (cursor !== stepId) {
      setJustFinishedProfile(false);
    }

    setAnswers(merged);
    setAnswered(nowAnswered);
    setStepId(cursor);
    setFreeText("");
    setIssues([]);
    keepPlace({ answers: merged, stepId: cursor, answered: nowAnswered, paused: false });
  }

  function goBack() {
    setIssues([]);
    setJustFinishedProfile(false);
    const target = previousStepId(stepId, answers, universe);
    setStepId(target);
    keepPlace({ answers, stepId: target, answered, paused: false });
  }

  async function notNow() {
    await saving.current;
    const result = await saveConversationDraft({ answers, stepId, answered, paused: true });
    if (result.ok) router.refresh();
    else setSaveNote("I couldn't save your place just now. Try again in a moment.");
  }

  function change(id: StepId) {
    setIssues([]);
    setJustFinishedProfile(false);
    setStepId(id);
    keepPlace({ answers, stepId: id, answered, paused: false });
  }

  async function save() {
    setFinishing(true);
    await saving.current; // so a place-save can't land after the conversation is finished
    const result = await finishConversation(answers, universe);
    setFinishing(false);
    if (result.ok) {
      setDone(true);
      return;
    }
    if ("issues" in result) setIssues(result.issues);
    else setSaveNote(`Couldn't save: ${result.error}`);
  }

  if (done) {
    return (
      <Card className="p-6">
        <p className="text-lg font-bold text-slate-900">{savedScreen.message}</p>
        <p className="mt-1 text-sm text-slate-600">{savedScreen.note}</p>
        <Button
          size="lg"
          className="mt-4 w-full"
          onClick={() => {
            router.refresh();
            router.push(savedScreen.cta.href);
          }}
        >
          {savedScreen.cta.label}
        </Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{progress ? `Question ${progress.number} of ${progress.of}` : step.kind === "summary" && !startAtReview ? "Nearly done" : ""}</span>
        {persistDraft && (
          <button type="button" onClick={notNow} className="font-semibold underline underline-offset-2">
            Not now
          </button>
        )}
      </div>

      {transcript.map((s) => (
        <Card key={s.id} className="p-4">
          <p className="text-sm font-semibold text-slate-900">{questionText(s.id, answers)}</p>
          <div className="mt-2 flex items-start justify-between gap-3">
            <p className="text-sm text-slate-700">{describeAnswer(s.id, answers, exercises, unit)}</p>
            <button type="button" onClick={() => change(s.id)} className="shrink-0 text-xs font-semibold underline underline-offset-2">
              Change
            </button>
          </div>
        </Card>
      ))}

      {justFinishedProfile && (
        <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
          That's your fitness profile. Now let's build your programme.
        </p>
      )}

      <Card className="p-5">
        <p className="text-lg font-bold text-slate-900">{questionText(stepId, answers)}</p>

        <div className="mt-4">
          <StepInput
            key={stepId}
            stepId={stepId}
            answers={answers}
            exercises={exercises}
            unit={unit}
            onAnswer={moveOn}
            onSkip={() => moveOn(skipStep(stepId, answers))}
            optional={step.optional}
          />
        </div>

        {FREE_TEXT_STEP_KINDS.has(step.kind) && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <label htmlFor="setup-free-text" className="text-xs font-semibold text-slate-500">
              Or say it your way
            </label>
            <textarea
              id="setup-free-text"
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm"
              placeholder="Three days a week, dumbbells, absolutely no burpees"
            />
            <Button className="mt-2" onClick={applyFreeText} disabled={freeText.trim().length === 0}>
              Tell me
            </Button>
          </div>
        )}

        {issues.map((issue) => {
          const target = stepForField(issue.field);
          return (
            <p key={`${issue.field}-${issue.message}`} role="alert" className="mt-3 text-sm font-medium text-red-600">
              {stepId === "summary" && target ? `${STEP_NAMES[target]}: ` : ""}
              {issue.message}
              {stepId === "summary" && target && (
                <button type="button" onClick={() => change(target)} className="ml-2 underline underline-offset-2">
                  Answer it
                </button>
              )}
            </p>
          );
        })}

        {stepId === "summary" && (!startAtReview || hasChanges) && (
          <Button size="lg" className="mt-4 w-full" disabled={finishing} onClick={save}>
            {finishing ? "Saving…" : "Save"}
          </Button>
        )}
      </Card>

      {stepId !== universe[0] && (
        <button type="button" onClick={goBack} className="self-start text-sm font-semibold text-slate-600 underline underline-offset-2">
          Back
        </button>
      )}
      {saveNote && <p className="text-xs text-amber-700">{saveNote}</p>}
    </div>
  );
}

const EXPERIENCE_PHRASES: Record<TrainingStatus, string> = {
  beginner: "a beginner",
  intermediate: "at an intermediate level",
  advanced: "advanced",
};

function experienceMessage(answers: NeedsAnswers): string {
  const level = experienceFrom(answers);
  return level ? `Thanks! Sounds like you're ${EXPERIENCE_PHRASES[level]}.` : "Thanks!";
}

/** The answer controls for one question. Plain skeleton (design-first). */
function StepInput({
  stepId,
  answers,
  exercises,
  unit,
  optional,
  onAnswer,
  onSkip,
}: {
  stepId: StepId;
  answers: NeedsAnswers;
  exercises: Exercises;
  unit: "kg" | "lb";
  optional: boolean;
  onAnswer: (next: NeedsAnswers) => void;
  onSkip: () => void;
}) {
  const step = conversationStep(stepId);
  const skip = optional ? (
    <button type="button" onClick={onSkip} className="mt-3 text-sm font-semibold text-slate-600 underline underline-offset-2">
      Skip
    </button>
  ) : null;

  if (step.kind === "result") {
    return (
      <Button className="w-full" onClick={() => onAnswer(answers)}>
        Carry on
      </Button>
    );
  }

  if (step.kind === "single" && stepId === "sessionMinutes") return <SessionMinutesInput answers={answers} onAnswer={onAnswer} skip={skip} />;

  if (step.kind === "single") {
    const field = step.field!;
    const current = answers[field];
    return (
      <div className="flex flex-col gap-2">
        {singleOptions(stepId).map(([value, label]) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={current === value}
            onClick={() => onAnswer({ ...answers, [field]: value })}
            className={`rounded-lg border px-3 py-3 text-left text-sm font-semibold ${
              current === value ? "border-accent-600 bg-accent-50 text-accent-700" : "border-slate-200 text-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
        {skip}
      </div>
    );
  }

  if (step.kind === "multi" && stepId === "equipment") return <EquipmentInput answers={answers} onAnswer={onAnswer} skip={skip} />;
  if (step.kind === "multi") return <MultiInput answers={answers} onAnswer={onAnswer} skip={skip} />;
  if (step.kind === "days") return <DaysInput answers={answers} onAnswer={onAnswer} skip={skip} />;
  if (step.kind === "number") {
    return stepId === "age" ? <AgeInput answers={answers} onAnswer={onAnswer} skip={skip} /> : <DumbbellInput answers={answers} unit={unit} onAnswer={onAnswer} skip={skip} />;
  }
  if (step.kind === "text") return <TextInput field={step.field as "name" | "limitationNote" | "likesDislikes"} answers={answers} onAnswer={onAnswer} skip={skip} />;
  if (step.kind === "exercises") {
    return <ExercisesInput field={step.field as "avoidExerciseIds" | "favouriteExerciseIds"} answers={answers} exercises={exercises} onAnswer={onAnswer} skip={skip} />;
  }
  return null;
}

function Tick({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <label className={`flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 ${disabled ? "opacity-50" : ""}`}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />
      {label}
    </label>
  );
}

/** Limitations only — equipment has its own `EquipmentInput` (2026-12-23). */
function MultiInput({ answers, onAnswer, skip }: { answers: NeedsAnswers; onAnswer: (next: NeedsAnswers) => void; skip: React.ReactNode }) {
  const [picked, setPicked] = useState<JointStressTag[]>(answers.limitations ?? []);
  const options = JOINT_STRESS_TAGS.map((v) => [v, LIMITATION_LABELS[v]] as const);
  return (
    <div className="flex flex-col gap-1">
      {options.map(([value, label]) => (
        <Tick key={value} label={label} checked={picked.includes(value)} onChange={() => setPicked(toggle(picked, value))} />
      ))}
      <Button className="mt-3 w-full" onClick={() => onAnswer({ ...answers, limitations: picked })}>
        Done
      </Button>
      {skip}
    </div>
  );
}

/**
 * "Where do you train?" (2026-12-23, coordinator relaying Maeve's red
 * post-it): a fully-equipped gym skips the checklist entirely (every
 * `GymEquipment` value); at home shows a short, real list — squat rack
 * (which means rack *and* barbell), dumbbells, kettlebell, bench, pull-up
 * bar, resistance bands. Bodyweight is never a tick: it's always added,
 * since it's always available, and choosing nothing at home means
 * bodyweight-only. Never fills in equipment someone didn't actually pick —
 * a selection the library can't fully serve shows up as the generator's
 * own "explained gap" wording, not a silently completed checklist.
 */
/**
 * `equipment` is what gets added when the tick is checked; `matches` is what
 * decides whether a saved profile should show it pre-ticked. These differ
 * only for "rack", which still adds a barbell along with it — but must not
 * *require* a barbell already on file to show the rack itself as ticked
 * (/code-review, 2026-12-23: a profile with `["rack"]` and no separate
 * `"barbell"` — possible from data saved before this slice — reopened with
 * Squat rack unticked, and tapping Done without changing anything silently
 * dropped the rack).
 */
const HOME_EQUIPMENT_OPTIONS: ReadonlyArray<{ key: GymEquipment; equipment: readonly GymEquipment[]; matches: readonly GymEquipment[] }> = [
  { key: "rack", equipment: ["rack", "barbell"], matches: ["rack"] },
  // A separate tick for a barbell with no rack (/code-review, 2026-12-23) — without
  // this, someone with just a bar and plates had no way to say so, and reopening
  // their saved profile (which correctly shows Squat rack unticked) and tapping
  // Done would otherwise drop the barbell they already had on file.
  { key: "barbell", equipment: ["barbell"], matches: ["barbell"] },
  { key: "dumbbells", equipment: ["dumbbells"], matches: ["dumbbells"] },
  { key: "kettlebell", equipment: ["kettlebell"], matches: ["kettlebell"] },
  { key: "bench", equipment: ["bench"], matches: ["bench"] },
  { key: "pull_up_bar", equipment: ["pull_up_bar"], matches: ["pull_up_bar"] },
  { key: "band", equipment: ["band"], matches: ["band"] },
];

/** A saved/seeded equipment list that includes gym-only kit reads as "Gym" — existing profiles map to the closest choice without losing any data. */
function looksLikeGym(equipment: readonly GymEquipment[] | undefined): boolean {
  return (equipment ?? []).some((item) => item === "cable" || item === "machine");
}

function EquipmentInput({ answers, onAnswer, skip }: { answers: NeedsAnswers; onAnswer: (next: NeedsAnswers) => void; skip: React.ReactNode }) {
  const existing = answers.equipment;
  const [location, setLocation] = useState<"home" | "gym" | undefined>(existing === undefined ? undefined : looksLikeGym(existing) ? "gym" : "home");
  const [picked, setPicked] = useState<GymEquipment[]>(
    existing !== undefined && !looksLikeGym(existing) ? HOME_EQUIPMENT_OPTIONS.filter((o) => o.matches.every((e) => existing.includes(e))).map((o) => o.key) : [],
  );

  if (location === "home") {
    return (
      <div className="flex flex-col gap-1">
        <button type="button" onClick={() => setLocation(undefined)} className="mb-1 self-start text-xs font-semibold text-slate-500 underline underline-offset-2">
          Change where you train
        </button>
        {HOME_EQUIPMENT_OPTIONS.map(({ key }) => (
          <Tick key={key} label={EQUIPMENT_LABELS[key]} checked={picked.includes(key)} onChange={() => setPicked(toggle(picked, key))} />
        ))}
        <Button
          className="mt-3 w-full"
          onClick={() => {
            const equipment = Array.from(new Set<GymEquipment>([...picked.flatMap((key) => HOME_EQUIPMENT_OPTIONS.find((o) => o.key === key)!.equipment), "bodyweight"]));
            onAnswer({ ...answers, equipment });
          }}
        >
          Done
        </Button>
        {skip}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={() => setLocation("home")} className="rounded-lg border border-slate-200 px-3 py-3 text-left text-sm font-semibold text-slate-800">
        At home
      </button>
      <button
        type="button"
        aria-pressed={location === "gym"}
        onClick={() => {
          setLocation("gym");
          onAnswer({ ...answers, equipment: [...GYM_EQUIPMENT] });
        }}
        className="rounded-lg border border-slate-200 px-3 py-3 text-left text-sm font-semibold text-slate-800"
      >
        Gym
      </button>
      {skip}
    </div>
  );
}

/**
 * Combined "which days will you train?" (2026-12-23, coordinator: "Combining
 * the days questions is right to do now"). Ticking specific weekdays sets
 * both the days and how many; with none ticked, pick a plain count instead
 * for "any days" (preferredDays stays empty, same meaning it always had).
 */
function DaysInput({ answers, onAnswer, skip }: { answers: NeedsAnswers; onAnswer: (next: NeedsAnswers) => void; skip: React.ReactNode }) {
  const [picked, setPicked] = useState<Weekday[]>(answers.preferredDays ?? []);
  const [count, setCount] = useState<number | undefined>(answers.preferredDays?.length ? undefined : answers.daysPerWeek);
  const days = picked.length > 0 ? picked.length : count;
  return (
    <div>
      <p className="mb-2 text-xs text-slate-500">Tick the days you'll train, or just say how many if it doesn't matter which.</p>
      <div className="flex flex-wrap gap-2">
        {WEEKDAY_LABELS.map((label, i) => {
          const day = (i + 1) as Weekday;
          const checked = picked.includes(day);
          return (
            <Tick
              key={label}
              label={label}
              checked={checked}
              disabled={!checked && picked.length >= MAX_DAYS_PER_WEEK}
              onChange={() => setPicked(toggle(picked, day).sort((a, b) => a - b))}
            />
          );
        })}
      </div>
      {picked.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {DAY_CHOICES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={count === value}
              onClick={() => setCount(value)}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                count === value ? "border-accent-600 bg-accent-50 text-accent-700" : "border-slate-200 text-slate-800"
              }`}
            >
              {value} days
            </button>
          ))}
        </div>
      )}
      <Button
        className="mt-3 w-full"
        disabled={!days || days < MIN_DAYS_PER_WEEK || days > MAX_DAYS_PER_WEEK}
        onClick={() => onAnswer({ ...answers, preferredDays: picked, daysPerWeek: days! })}
      >
        Done
      </Button>
      {skip}
    </div>
  );
}

/**
 * "Recommend one for me" (2026-12-23, coordinator relaying a red post-it):
 * works out a length from the engine's own estimate of the programme your
 * other answers would give you, via a Server Action (session-duration.ts
 * calls `generateProgramme`, which is domain logic — kept out of this
 * component per the layering rule). Still just one of the buttons — tap any
 * other length to change it.
 */
function SessionMinutesInput({ answers, onAnswer, skip }: { answers: NeedsAnswers; onAnswer: (next: NeedsAnswers) => void; skip: React.ReactNode }) {
  const [recommendation, setRecommendation] = useState<SessionMinutesRecommendation | { error: string } | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [picked, setPicked] = useState<number | undefined>(answers.sessionMinutes);

  async function recommend() {
    setLoading(true);
    try {
      const result = await recommendSessionLength(answers);
      setRecommendation(result);
      // Only pre-highlights it — still just one of the buttons below, same as any
      // other single-choice question, so you see the reason before it's final and
      // can tap a different length instead.
      if (!("error" in result)) setPicked(result.minutes);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={recommend}
        disabled={loading}
        className="rounded-lg border border-accent-600 bg-accent-50 px-3 py-3 text-left text-sm font-semibold text-accent-700 disabled:opacity-60"
      >
        {loading ? "Working it out…" : "Recommend one for me"}
      </button>
      {recommendation && ("error" in recommendation ? <p className="text-xs text-slate-500">{recommendation.error}</p> : <p className="text-xs text-slate-500">{recommendation.reason}</p>)}
      {singleOptions("sessionMinutes").map(([value, label]) => (
        <button
          key={String(value)}
          type="button"
          aria-pressed={picked === value}
          onClick={() => onAnswer({ ...answers, sessionMinutes: value as number })}
          className={`rounded-lg border px-3 py-3 text-left text-sm font-semibold ${
            picked === value ? "border-accent-600 bg-accent-50 text-accent-700" : "border-slate-200 text-slate-800"
          }`}
        >
          {label}
        </button>
      ))}
      {skip}
    </div>
  );
}

function DumbbellInput({
  answers,
  unit,
  onAnswer,
  skip,
}: {
  answers: NeedsAnswers;
  unit: "kg" | "lb";
  onAnswer: (next: NeedsAnswers) => void;
  skip: React.ReactNode;
}) {
  const known = answers.heaviestDumbbellKg;
  const [text, setText] = useState(known !== undefined ? String(toDisplayWeight(known, unit)) : "");
  const [problem, setProblem] = useState<string | undefined>(undefined);
  function done() {
    const kg = parseDisplayedWeight(text, unit, known);
    if (kg === undefined) {
      setProblem(`Enter a weight in ${unit}, or skip.`);
      return;
    }
    onAnswer({ ...answers, heaviestDumbbellKg: kg });
  }
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700">
        Heaviest dumbbell ({unit})
        <input
          type="number"
          inputMode="decimal"
          step={displayWeightStep(unit)}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      {problem && <p className="mt-2 text-sm text-red-600">{problem}</p>}
      <Button className="mt-3 w-full" onClick={done}>
        Done
      </Button>
      {skip}
    </div>
  );
}

const TEXT_FIELD_LABELS: Record<"name" | "limitationNote" | "likesDislikes", string> = {
  name: "Name",
  limitationNote: "Note",
  likesDislikes: "Likes and dislikes",
};

function TextInput({
  field,
  answers,
  onAnswer,
  skip,
}: {
  field: "name" | "limitationNote" | "likesDislikes";
  answers: NeedsAnswers;
  onAnswer: (next: NeedsAnswers) => void;
  skip: React.ReactNode;
}) {
  const [text, setText] = useState(answers[field] ?? "");
  return (
    <div>
      <textarea
        rows={field === "name" ? 1 : 3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label={TEXT_FIELD_LABELS[field]}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <Button className="mt-3 w-full" onClick={() => onAnswer({ ...answers, [field]: text.trim() || undefined })}>
        Done
      </Button>
      {skip}
    </div>
  );
}

function AgeInput({ answers, onAnswer, skip }: { answers: NeedsAnswers; onAnswer: (next: NeedsAnswers) => void; skip: React.ReactNode }) {
  const [text, setText] = useState(answers.age !== undefined ? String(answers.age) : "");
  const [problem, setProblem] = useState<string | undefined>(undefined);
  function done() {
    const age = Number(text);
    if (text.trim().length === 0 || !Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE) {
      setProblem(`Age should be ${MIN_AGE}–${MAX_AGE}, or skip.`);
      return;
    }
    onAnswer({ ...answers, age });
  }
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700">
        Age
        <input type="number" inputMode="numeric" step={1} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </label>
      {problem && <p className="mt-1 text-sm text-red-600">{problem}</p>}
      <Button className="mt-3 w-full" onClick={done}>
        Done
      </Button>
      {skip}
    </div>
  );
}

/** "Any?" first; only then a search and a short list (progressive disclosure). */
function ExercisesInput({
  field,
  answers,
  exercises,
  onAnswer,
  skip,
}: {
  field: "avoidExerciseIds" | "favouriteExerciseIds";
  answers: NeedsAnswers;
  exercises: Exercises;
  onAnswer: (next: NeedsAnswers) => void;
  skip: React.ReactNode;
}) {
  const [picked, setPicked] = useState<string[]>(answers[field] ?? []);
  const [open, setOpen] = useState(picked.length > 0);
  const [search, setSearch] = useState("");

  if (!open) {
    return (
      <div className="flex flex-col gap-2">
        <Button className="w-full" onClick={() => setOpen(true)}>
          Yes, pick some
        </Button>
        {skip}
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const matches = query === "" ? exercises.filter((e) => picked.includes(e.id)) : exercises.filter((e) => e.name.toLowerCase().includes(query)).slice(0, 8);
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700">
        Search exercises
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="For example, squat"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <div className="mt-2 flex flex-col gap-1">
        {matches.map((exercise) => (
          <Tick key={exercise.id} label={exercise.name} checked={picked.includes(exercise.id)} onChange={() => setPicked(toggle(picked, exercise.id))} />
        ))}
        {query === "" && picked.length === 0 && <p className="text-xs text-slate-500">Type to find an exercise.</p>}
        {query !== "" && matches.length === 0 && <p className="text-xs text-slate-500">No exercises match.</p>}
      </div>
      <p className="mt-2 text-xs text-slate-500">{picked.length} chosen</p>
      <Button className="mt-3 w-full" onClick={() => onAnswer({ ...answers, [field]: picked })}>
        Done
      </Button>
      {skip}
    </div>
  );
}
