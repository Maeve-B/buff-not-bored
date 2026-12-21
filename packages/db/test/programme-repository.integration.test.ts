/**
 * Your programme (S-012) against the local Postgres. No other test file
 * touches the `programmes` table, so this file owns it outright (CLAUDE.md
 * rule 5) rather than tagging individual rows.
 */

import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { PRESET_PROGRAMME_1, type NeedsProfile, type PresetProgramme } from "@buff-not-bored/domain";
import { prisma } from "../src/client.js";
import { acceptProgramme, getActiveProgramme } from "../src/repositories/programme-repository.js";

async function clearProgrammes() {
  await prisma.programme.deleteMany({});
}

beforeEach(clearProgrammes);
afterAll(async () => {
  await clearProgrammes();
  await prisma.$disconnect();
});

const needsProfile: NeedsProfile = {
  goal: "hypertrophy",
  trainingDuration: "2_to_12_months",
  trainingKind: "free_weights",
  techniqueConfidence: "some",
  daysPerWeek: 3,
  preferredDays: [],
  sessionMinutes: 45,
  equipment: ["dumbbells", "bench"],
  limitations: [],
  avoidExerciseIds: [],
  favouriteExerciseIds: [],
  source: "form",
};

const generated: PresetProgramme = {
  id: "generated-programme",
  name: "Your 3-day hypertrophy programme",
  source: "generated",
  goal: "hypertrophy",
  trainingStatusTarget: "intermediate",
  explanations: ["Day 1: goblet squat for a lower-body exercise."],
  generationInputs: needsProfile,
  sessions: [{ id: "generated-day-1", dayLabel: "Day 1", focus: "Goblet Squat", slots: [{ exerciseId: "goblet-squat", sets: 3, reps: { min: 8, max: 12 } }] }],
};

describe("programme repository (S-012)", () => {
  it("falls back to Preset Programme 1 when nothing has been accepted", async () => {
    expect(await getActiveProgramme()).toEqual(PRESET_PROGRAMME_1);
  });

  it("accepting a programme makes it the active one, with Preset 1 no longer in play", async () => {
    const accepted = await acceptProgramme(generated);
    expect(accepted.name).toBe(generated.name);
    expect(accepted.id).not.toBe(generated.id); // the database assigns its own id

    const active = await getActiveProgramme();
    expect(active).toEqual(accepted);
    expect(active.id).not.toBe(PRESET_PROGRAMME_1.id);
  });

  it("keeps a replaced programme in the table, but no longer active", async () => {
    const first = await acceptProgramme(generated);
    const second = await acceptProgramme({ ...generated, name: "A second generated programme" });

    const active = await getActiveProgramme();
    expect(active.id).toBe(second.id);

    const replacedRow = await prisma.programme.findUniqueOrThrow({ where: { id: first.id } });
    expect(replacedRow.isActive).toBe(false);
    expect(replacedRow.replacedAt).not.toBeNull();
  });

  it("round-trips sessions, emphasis and the generating profile exactly", async () => {
    const withEmphasis: PresetProgramme = { ...generated, emphasis: ["glutes"] };
    const accepted = await acceptProgramme(withEmphasis);
    expect(accepted.sessions).toEqual(generated.sessions);
    expect(accepted.emphasis).toEqual(["glutes"]);
    expect(accepted.generationInputs).toEqual(needsProfile);
  });
});
