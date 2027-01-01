"use client";

import { useState } from "react";
import { ControlPanel, type Version } from "./ControlPanel";
import { buildFakeHomeData, type Situation } from "./data";
import { PhoneFrame } from "./PhoneFrame";
import { VersionA } from "./VersionA";
import { VersionB } from "./VersionB";
import { VersionC } from "./VersionC";

/**
 * Home design exploration (prototypes branch, /lab only — see
 * LAB_NOTES.md). Three structurally different takes on Home, each fed the
 * same fake data for whichever situation is picked below. No database or
 * AI calls.
 */
export default function LabHomePage() {
  const [version, setVersion] = useState<Version>("A");
  const [situation, setSituation] = useState<Situation>("workout_ready");
  const data = buildFakeHomeData(situation);

  return (
    <div className="flex min-h-dvh flex-col items-center gap-6 p-6">
      <ControlPanel version={version} situation={situation} onVersionChange={setVersion} onSituationChange={setSituation} />
      <PhoneFrame>
        {version === "A" && <VersionA data={data} />}
        {version === "B" && <VersionB key={situation} data={data} />}
        {version === "C" && <VersionC data={data} />}
      </PhoneFrame>
    </div>
  );
}
