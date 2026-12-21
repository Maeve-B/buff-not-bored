"use client";

import type { CurrentWeights, LastTimeOnExercise, PresetProgramme } from "@buff-not-bored/domain";
import { useEffect } from "react";
import { useStrengthStore } from "@/lib/strength-store";
import { StrengthActiveWorkout } from "./StrengthActiveWorkout";
import { StrengthComplete } from "./StrengthComplete";
import { StrengthOverview } from "./StrengthOverview";

export function StrengthScreen({
  programme,
  currentWeights,
  nextSessionId,
  lastTime,
}: {
  programme?: PresetProgramme;
  currentWeights: CurrentWeights;
  nextSessionId?: string;
  lastTime?: Record<string, LastTimeOnExercise>;
}) {
  const status = useStrengthStore((s) => s.status);
  const applyCurrentWeights = useStrengthStore((s) => s.applyCurrentWeights);
  const applyProgramme = useStrengthStore((s) => s.applyProgramme);
  const applyNextSession = useStrengthStore((s) => s.applyNextSession);
  const applyLastTime = useStrengthStore((s) => s.applyLastTime);
  const applyRememberedLightDay = useStrengthStore((s) => s.applyRememberedLightDay);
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
  // Client-only, after mount (D-027): the server's first render is always "off" (no localStorage there).
  useEffect(() => applyRememberedLightDay(), [applyRememberedLightDay]);
  if (status === "in_progress") return <StrengthActiveWorkout />;
  if (status === "completed") return <StrengthComplete />;
  return <StrengthOverview />;
}
