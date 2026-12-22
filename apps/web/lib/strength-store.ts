"use client";

/**
 * In-memory store for the Classic Strength flow — same pattern as lib/store.ts
 * (Circuit): bookkeeping + calls into lib/strength-service.ts, no optimisation
 * or progression logic here.
 *
 * Persistence: see lib/store.ts's header comment — the same workoutId/
 * snapshot/save-queue/local-fallback pattern applies here identically.
 */

import type { CurrentWeights, JointStressTag, LastTimeOnExercise, PainSwap, PresetProgramme, StrengthSession } from "@buff-not-bored/domain";
import { countCompletedSets, hasLoggedSet, isSetLogged } from "@buff-not-bored/domain";
import { create } from "zustand";
import { persistWorkoutSnapshot } from "./actions/save-workout";
import { clearFallbackSnapshotIfRevision, writeFallbackSnapshot } from "./local-fallback";
import { readRememberedLightDay, writeRememberedLightDay } from "./light-day-preference";
import { mergeServerWeights, persistStartingWeight, type WeightSaveError } from "./starting-weight";
import {
  buildStrengthSession,
  logStrengthSet,
  nextStrengthSessionId,
  painAdaptedSessionPlan,
  prescribeSessionWeights,
  resolveStartingWeight,
  STRENGTH_PROGRAMME,
  strengthStandaloneWorkoutName,
  strengthWorkoutName,
  type StrengthSetLogInput,
} from "./strength-service";
import type { CompletedStrengthWorkout, SaveStatus, StrengthWorkoutSnapshot } from "./types";

export type WorkoutStatus = "idle" | "in_progress" | "completed";
export type { SaveStatus };

/** The subset of domain `WorkoutStatus` a snapshot save ever carries — distinct from the local `WorkoutStatus` above (UI state, includes "idle"). */
type PersistableStatus = "in_progress" | "completed";

interface StrengthAppData {
  workoutId: string;
  /** Your active programme (S-012) — Preset Programme 1 until the page's load replaces it, and whenever nothing's been accepted. */
  programme: PresetProgramme;
  /** Which of the programme's sessions this is, e.g. "monday". */
  sessionId: string;
  /** True once you've picked a session yourself, or the rotation moved on in this tab, so the page's suggestion no longer replaces it. */
  sessionChosen: boolean;
  session: StrengthSession;
  /** Your weights, loaded by the page from the server; first-use weights are added here as you log them. */
  currentWeights: CurrentWeights;
  /** Mirrors `session.isLightDay` for convenience — kept in sync wherever the session is rebuilt. */
  isLightDay: boolean;
  /** Regions you reported pain in on today's check-in (S-018, §6.6) — from the server, so safe at first render (unlike `isLightDay`'s remembered choice). */
  painRegions: JointStressTag[];
  /** Which slots were swapped for `painRegions`, and why — for the overview to explain. Cleared if `painRegions` no longer calls for them. */
  painSwaps: PainSwap[];
  status: WorkoutStatus;
  startedAt?: number;
  completedAt?: number;
  history: CompletedStrengthWorkout[];
  saveStatus: SaveStatus;
  saveError?: string;
  /** Set when a first-use starting weight didn't save. */
  weightSaveError?: WeightSaveError;
  /** What you did last time on each exercise, for the "ready to go up" nudge (D-014). */
  lastTime: Record<string, LastTimeOnExercise>;
  /** Exercises finished in this tab, newer than anything the page loaded. */
  lastTimeThisTab: Record<string, LastTimeOnExercise>;
  /** Started on its own from the Workouts tab (S-023, `forceSession`), not as part of the programme's rotation — so it's shown and saved by its focus alone, with no day. */
  standalone: boolean;
}

interface StrengthAppActions {
  applyCurrentWeights: (weights: CurrentWeights) => void;
  applyLastTime: (lastTime: Record<string, LastTimeOnExercise>) => void;
  /** The server's active programme (S-012). Applied only before you start — once a workout is under way, you keep running the programme it started on. */
  applyProgramme: (programme: PresetProgramme) => void;
  /** The session the rotation says is due. Applied only before you start, and only if you haven't picked one. */
  applyNextSession: (sessionId: string) => void;
  /** Picks one of the programme's sessions before starting. */
  chooseSession: (sessionId: string) => void;
  /**
   * The Workouts tab's "open exactly this one" (S-023) — takes the
   * workout's own programme directly, rather than relying on
   * `applyProgramme`'s effect (which no-ops while `status` is
   * "completed", same as every other `apply*` above — exactly the state
   * this can be called from, unlike those). Unlike `chooseSession`, this
   * is safe to call even if the last workout finished but you haven't
   * tapped "Done" yet (nothing of its data is lost; it already persisted),
   * though it still never interrupts one actually in progress.
   */
  forceSession: (programme: PresetProgramme, sessionId: string) => void;
  /** Switches today's session to/from a light day (§6.6) — only while it hasn't started. */
  toggleLightDay: () => void;
  /** The server's check-in-reported pain regions for today (S-018). Applied only before you start. */
  applyPainRegions: (painRegions: JointStressTag[]) => void;
  /** Applies your remembered light-day choice (D-027) — client-only, called once after mount so the server's first render (always off) isn't contradicted mid-render. */
  applyRememberedLightDay: () => void;
  startWorkout: () => void;
  logSet: (exerciseId: string, setNumber: number, input: StrengthSetLogInput) => void;
  completeWorkout: () => void;
  startNewWorkout: () => void;
}

type StrengthAppState = StrengthAppData & StrengthAppActions;

/**
 * `isLightDay` defaults to false, never to `readRememberedLightDay()` —
 * this runs during SSR too (no `window`), and reading real localStorage
 * only on the client would make the server's first render disagree with
 * the client's, which React treats as a hydration error. The remembered
 * choice is applied client-only, after mount, by `applyRememberedLightDay`
 * (see StrengthScreen.tsx) and explicitly by `startNewWorkout` below.
 */
function freshData(
  programme: PresetProgramme = STRENGTH_PROGRAMME,
  currentWeights: CurrentWeights = {},
  sessionId: string = nextStrengthSessionId(programme, undefined),
  isLightDay = false,
  painRegions: JointStressTag[] = [],
  standalone = false,
): StrengthAppData {
  return {
    workoutId: crypto.randomUUID(),
    programme,
    sessionId,
    sessionChosen: false,
    session: buildStrengthSession(programme, sessionId, currentWeights, isLightDay, painRegions),
    currentWeights,
    isLightDay,
    painRegions,
    painSwaps: painAdaptedSessionPlan(programme, sessionId, isLightDay, painRegions).swaps,
    status: "idle",
    startedAt: undefined,
    completedAt: undefined,
    history: [],
    saveStatus: "idle",
    saveError: undefined,
    weightSaveError: undefined,
    lastTime: {},
    lastTimeThisTab: {},
    standalone,
  };
}

/** "Wednesday · Deadlift and shoulders" as part of the rotation, or just "Deadlift and shoulders" standalone (S-023). */
function workoutNameFor(state: Pick<StrengthAppData, "programme" | "sessionId" | "standalone">): string {
  return state.standalone ? strengthStandaloneWorkoutName(state.programme, state.sessionId) : strengthWorkoutName(state.programme, state.sessionId);
}

function sameRegions(a: JointStressTag[], b: JointStressTag[]): boolean {
  return a.length === b.length && a.every((tag) => b.includes(tag));
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Per exercise, the newer of two "last time" records; the page's wins a tie, as it may come from another device. */
function newerOf(
  fromPage: Record<string, LastTimeOnExercise>,
  fromThisTab: Record<string, LastTimeOnExercise>,
): Record<string, LastTimeOnExercise> {
  const merged = { ...fromPage };
  for (const [id, entry] of Object.entries(fromThisTab)) {
    const page = merged[id];
    if (!page || entry.dateIso > page.dateIso) merged[id] = entry;
  }
  return merged;
}

/** The exercises you logged in this session, as "last time" for the next one. */
function lastTimeFrom(workoutId: string, dateIso: string, session: StrengthSession): Record<string, LastTimeOnExercise> {
  const entries = session.exercises
    .filter((se) => se.sets.some(isSetLogged))
    .map((se): [string, LastTimeOnExercise] => [
      se.exercise.id,
      {
        workoutId,
        dateIso,
        weight: se.recommendation?.baseWeight,
        sets: se.sets.map(({ actualReps, actualDuration, actualWeight }) => ({ actualReps, actualDuration, actualWeight })),
      },
    ]);
  return Object.fromEntries(entries);
}

/** Exported so tests can reset the store's data fields between cases. */
export function getInitialStrengthState(): StrengthAppData {
  return freshData();
}

function buildSnapshot(state: StrengthAppData, status: PersistableStatus): StrengthWorkoutSnapshot {
  return {
    id: state.workoutId,
    dateIso: new Date().toISOString(),
    workoutName: workoutNameFor(state),
    workoutType: "classic_strength",
    status,
    session: state.session,
    programmeId: state.programme.id,
    scheduledWorkoutId: state.sessionId,
    durationMs: status === "completed" && state.startedAt !== undefined && state.completedAt !== undefined ? state.completedAt - state.startedAt : undefined,
  };
}

export const useStrengthStore = create<StrengthAppState>((set, get) => {
  // Serializes network saves for this store so they execute, and settle
  // saveStatus, strictly in the order their triggering actions happened.
  let saveQueue: Promise<void> = Promise.resolve();
  // Monotonically increasing — tags each local fallback write so an older
  // save's success can never delete a newer, not-yet-confirmed write (see
  // lib/local-fallback.ts's doc comment for the exact race this prevents).
  let nextRevision = 0;

  /**
   * Writes the synchronous local fallback immediately, then queues the
   * network save. `saving` is set right away (always safe to re-assert);
   * `saved`/`error` are only ever set from inside a job's own turn in the
   * queue, so a stale job can never overwrite a newer job's result. The
   * fallback is only cleared once ITS OWN revision's save succeeds.
   */
  function persistAndTrack(status: PersistableStatus) {
    const revision = ++nextRevision;
    writeFallbackSnapshot(buildSnapshot(get(), status), revision);
    set({ saveStatus: "saving", saveError: undefined });

    saveQueue = saveQueue.then(async () => {
      const snapshot = buildSnapshot(get(), status);
      try {
        const result = await persistWorkoutSnapshot(snapshot);
        if (result.ok) {
          clearFallbackSnapshotIfRevision(snapshot.id, revision);
          set({ saveStatus: "saved", saveError: undefined });
        } else {
          set({ saveStatus: "error", saveError: result.error });
        }
      } catch (error) {
        set({ saveStatus: "error", saveError: error instanceof Error ? error.message : "Unknown error while saving workout" });
      }
    });
  }

  async function recordStartingWeight(exerciseName: string, exerciseId: string, weight: number) {
    const error = await persistStartingWeight(exerciseName, exerciseId, weight);
    if (error) set({ weightSaveError: error });
  }

  return {
    ...freshData(),

    // Re-prescribes the session you already have (keeping any refresh or swap), never rebuilding it.
    // A workout in progress only gets blank weights filled in (§3.3).
    applyCurrentWeights: (weights) =>
      set((state) => {
        const currentWeights = mergeServerWeights(state.currentWeights, weights);
        return { currentWeights, session: prescribeSessionWeights(state.session, currentWeights, state.status !== "idle") };
      }),

    applyLastTime: (lastTime) => set((state) => ({ lastTime: newerOf(lastTime, state.lastTimeThisTab) })),

    applyProgramme: (programme) =>
      set((state) => {
        if (state.status !== "idle" || state.programme.id === programme.id) return {};
        return {
          programme,
          sessionChosen: false,
          standalone: false,
          session: buildStrengthSession(programme, state.sessionId, state.currentWeights, state.isLightDay, state.painRegions),
          painSwaps: painAdaptedSessionPlan(programme, state.sessionId, state.isLightDay, state.painRegions).swaps,
        };
      }),

    applyNextSession: (sessionId) =>
      set((state) => {
        if (state.status !== "idle" || state.sessionChosen || state.sessionId === sessionId) return {};
        return {
          sessionId,
          standalone: false,
          session: buildStrengthSession(state.programme, sessionId, state.currentWeights, state.isLightDay, state.painRegions),
          painSwaps: painAdaptedSessionPlan(state.programme, sessionId, state.isLightDay, state.painRegions).swaps,
        };
      }),

    chooseSession: (sessionId) =>
      set((state) => {
        if (state.status !== "idle") return {};
        return {
          sessionId,
          sessionChosen: true,
          standalone: false,
          session: buildStrengthSession(state.programme, sessionId, state.currentWeights, state.isLightDay, state.painRegions),
          painSwaps: painAdaptedSessionPlan(state.programme, sessionId, state.isLightDay, state.painRegions).swaps,
        };
      }),

    forceSession: (programme, sessionId) => {
      if (get().status === "completed") get().startNewWorkout();
      if (get().status !== "idle") return;
      // Only `programme` needs setting directly here — chooseSession (below) reads
      // it from state and rebuilds `session` itself for the real `sessionId`, so
      // building one here first would only be thrown away.
      set({ programme });
      get().chooseSession(sessionId);
      set({ standalone: true });
    },

    toggleLightDay: () =>
      set((state) => {
        if (state.status !== "idle") return {};
        const isLightDay = !state.isLightDay;
        // A standalone workout (S-023) isn't your real rotation, so toggling light day here
        // shouldn't change the device-wide remembered choice the *next real* session reads.
        if (!state.standalone) writeRememberedLightDay(isLightDay);
        return {
          isLightDay,
          session: buildStrengthSession(state.programme, state.sessionId, state.currentWeights, isLightDay, state.painRegions),
          painSwaps: painAdaptedSessionPlan(state.programme, state.sessionId, isLightDay, state.painRegions).swaps,
        };
      }),

    applyRememberedLightDay: () =>
      set((state) => {
        if (state.status !== "idle") return {};
        const isLightDay = readRememberedLightDay();
        if (isLightDay === state.isLightDay) return {};
        return {
          isLightDay,
          session: buildStrengthSession(state.programme, state.sessionId, state.currentWeights, isLightDay, state.painRegions),
          painSwaps: painAdaptedSessionPlan(state.programme, state.sessionId, isLightDay, state.painRegions).swaps,
        };
      }),

    applyPainRegions: (painRegions) =>
      set((state) => {
        if (state.status !== "idle" || sameRegions(state.painRegions, painRegions)) return {};
        return {
          painRegions,
          session: buildStrengthSession(state.programme, state.sessionId, state.currentWeights, state.isLightDay, painRegions),
          painSwaps: painAdaptedSessionPlan(state.programme, state.sessionId, state.isLightDay, painRegions).swaps,
        };
      }),

    startWorkout: () => {
      set({ status: "in_progress", startedAt: Date.now() });
      persistAndTrack("in_progress");
    },

    logSet: (exerciseId, setNumber, input) => {
      set((state) => ({ session: logStrengthSet(state.session, exerciseId, setNumber, input) }));
      const starting = resolveStartingWeight(get().session, exerciseId, get().currentWeights, input.actualWeight);
      if (starting) {
        set((state) => ({ session: starting.session, currentWeights: { ...state.currentWeights, [exerciseId]: starting.weight } }));
        const name = get().session.exercises.find((se) => se.exercise.id === exerciseId)?.exercise.name ?? exerciseId;
        void recordStartingWeight(name, exerciseId, starting.weight);
      }
      persistAndTrack("in_progress");
    },

    completeWorkout: () => {
      const state = get();
      const { completed, total } = countCompletedSets(state.session);
      const completedAt = Date.now();
      const entry: CompletedStrengthWorkout = {
        id: state.workoutId,
        dateIso: new Date(completedAt).toISOString(),
        workoutName: workoutNameFor(state),
        workoutType: "classic_strength",
        durationMs: completedAt - (state.startedAt ?? completedAt),
        totalSets: total,
        setsCompleted: completed,
        session: state.session,
      };
      set({ status: "completed", completedAt, history: [entry, ...state.history] });
      persistAndTrack("completed");
    },

    // Deliberately does NOT clear the previous workout's local fallback —
    // an unsynced entry must survive the user moving on, for a future
    // recovery feature. It's only ever removed by its own save succeeding
    // (see persistAndTrack above).
    // The rotation moves on once a set was logged (D-011); otherwise the same session is offered again.
    // Once it has moved on here, a page still holding an older suggestion can't move it back.
    // A standalone workout (S-023, started from the Workouts tab) isn't part of any rotation, so it
    // never auto-advances to a "next" session here — finishing one just offers the same one again.
    startNewWorkout: () =>
      set((state) => {
        const advanced = !state.standalone && hasLoggedSet(state.session);
        const sessionId = advanced ? nextStrengthSessionId(state.programme, state.sessionId) : state.sessionId;
        // Only a finished, non-light-day session counts as "last time" (§6.6: a light day never seeds a future nudge either).
        const finished =
          state.status === "completed" && !state.session.isLightDay ? lastTimeFrom(state.workoutId, todayIso(), state.session) : {};
        const lastTimeThisTab = { ...state.lastTimeThisTab, ...finished };
        return {
          // Explicit, not freshData's default: this runs from a click, not SSR, so reading the
          // remembered choice (D-027) here carries it into the next workout with no hydration risk.
          ...freshData(state.programme, state.currentWeights, sessionId, readRememberedLightDay(), state.painRegions, state.standalone),
          sessionChosen: advanced,
          history: state.history,
          lastTimeThisTab,
          lastTime: newerOf(state.lastTime, lastTimeThisTab),
        };
      }),
  };
});
