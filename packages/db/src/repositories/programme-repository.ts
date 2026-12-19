/**
 * Your programme (S-012, §9.3): exactly one ACTIVE programme at a time.
 * Preset Programme 1 is never written here — it stays code-defined data in
 * packages/domain, and `getActiveProgramme` falls back to it directly when
 * no row is active, so nothing changes for anyone until a generated
 * programme is actually accepted (D-019).
 */

import { PRESET_PROGRAMME_1, type Emphasis, type NeedsGoal, type NeedsProfile, type PresetProgramme, type PresetSession, type ProgrammeSource, type TrainingStatus } from "@buff-not-bored/domain";
import { Prisma, type Programme as ProgrammeRow } from "@prisma/client";
import { prisma } from "../client.js";

function toDomain(row: ProgrammeRow): PresetProgramme {
  return {
    id: row.id,
    name: row.name,
    source: row.source as ProgrammeSource,
    goal: row.goal as NeedsGoal,
    emphasis: row.emphasis.length > 0 ? (row.emphasis as Emphasis[]) : undefined,
    trainingStatusTarget: (row.trainingStatusTarget ?? undefined) as TrainingStatus | undefined,
    explanations: row.explanations.length > 0 ? row.explanations : undefined,
    generationInputs: (row.generationInputs ?? undefined) as unknown as NeedsProfile | undefined,
    sessions: row.sessions as unknown as PresetSession[],
  };
}

/** Your one active programme — Preset Programme 1 until you accept a generated one (D-019). */
export async function getActiveProgramme(): Promise<PresetProgramme> {
  const row = await prisma.programme.findFirst({ where: { isActive: true }, orderBy: { createdAt: "desc" } });
  return row ? toDomain(row) : PRESET_PROGRAMME_1;
}

/**
 * Replaces your active programme with `programme` (S-012, D-019). Any
 * previous active row is kept, marked replaced, never deleted — your
 * logged history and progress still point at it; there's no "switch back"
 * to it from here, by design. Returns the newly active programme, with
 * its real database id.
 */
export async function acceptProgramme(programme: PresetProgramme): Promise<PresetProgramme> {
  return prisma.$transaction(async (tx) => {
    await tx.programme.updateMany({ where: { isActive: true }, data: { isActive: false, replacedAt: new Date() } });
    const row = await tx.programme.create({
      data: {
        name: programme.name,
        source: programme.source,
        goal: programme.goal,
        emphasis: programme.emphasis ?? [],
        trainingStatusTarget: programme.trainingStatusTarget ?? null,
        explanations: programme.explanations ?? [],
        generationInputs: (programme.generationInputs as unknown as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        sessions: programme.sessions as unknown as Prisma.InputJsonValue,
        isActive: true,
      },
    });
    return toDomain(row);
  });
}
