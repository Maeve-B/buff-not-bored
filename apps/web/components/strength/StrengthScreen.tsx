"use client";

import type { CurrentWeights, LastTimeOnExercise, PresetProgramme } from "@buff-not-bored/domain";
import { useEffect } from "react";
import type { CheckInAdaptation } from "@/lib/actions/strength-programme";
import { useStrengthStore } from "@/lib/strength-store";
import { StrengthActiveWorkout } from "./StrengthActiveWorkout";
import { StrengthComplete } from "./StrengthComplete";
import { StrengthOverview } from "./StrengthOverview";

export function StrengthScreen({
  programme,
  currentWeights,
  nextSessionId,
  forceSessionId,
  lastTime,
  checkInAdaptation,
}: {
  programme?: PresetProgramme;
  currentWeights: CurrentWeights;
  /** The session the rotation suggests — a soft default, overridden by whatever you pick yourself. */
  nextSessionId?: string;
  /**
   * Opens straight into this session (the Workouts tab: a specific
   * built-in session, not "whatever's due"), overriding any earlier pick
   * in this tab — unless a workout is actually in progress, which this
   * never interrupts (same rule as every other prop here).
   */
  forceSessionId?: string;
  lastTime?: Record<string, LastTimeOnExercise>;
  checkInAdaptation?: CheckInAdaptation;
}) {
  const status = useStrengthStore((s) => s.status);
  const applyCurrentWeights = useStrengthStore((s) => s.applyCurrentWeights);
  const applyProgramme = useStrengthStore((s) => s.applyProgramme);
  const applyNextSession = useStrengthStore((s) => s.applyNextSession);
  const forceSession = useStrengthStore((s) => s.forceSession);
  const applyLastTime = useStrengthStore((s) => s.applyLastTime);
  const applyRememberedLightDay = useStrengthStore((s) => s.applyRememberedLightDay);
  const applyPainRegions = useStrengthStore((s) => s.applyPainRegions);
  useEffect(() => {
    if (lastTime) applyLastTime(lastTime);
  }, [applyLastTime, lastTime]);
  useEffect(() => applyCurrentWeights(currentWeights), [applyCurrentWeights, currentWeights]);
  useEffect(() => {
    if (programme) applyProgramme(programme);
  }, [applyProgramme, programme]);
  useEffect(() => {
    if (nextSessionId) applyNextSession(nextSessionId);
  }, [applyNextSession, nextSessionId]);
  useEffect(() => {
    if (forceSessionId && programme) forceSession(programme, forceSessionId);
  }, [forceSession, programme, forceSessionId]);
  // Client-only, after mount (D-027): the server's first render is always "off" (no localStorage there).
  useEffect(() => applyRememberedLightDay(), [applyRememberedLightDay]);
  useEffect(() => {
    if (checkInAdaptation) applyPainRegions(checkInAdaptation.painRegions);
  }, [applyPainRegions, checkInAdaptation]);
  if (status === "in_progress") return <StrengthActiveWorkout />;
  if (status === "completed") return <StrengthComplete />;
  return (
    <StrengthOverview offerLightDay={checkInAdaptation?.offerLightDay ?? false} suggestProfessional={checkInAdaptation?.suggestProfessional ?? false} />
  );
}
