import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import { parseFreeTextSetup } from "../src/entities/free-text-setup.js";

const LIBRARY = EXERCISES.map((exercise) => ({ id: exercise.id, name: exercise.name }));

describe("parseFreeTextSetup (the setup chat's own text reader, §5.14 Phase 1 scope)", () => {
  it("picks out days a week, equipment and an avoid, from Maeve's own example", () => {
    const { answers, understood } = parseFreeTextSetup("Three days a week, dumbbells, absolutely no push ups", LIBRARY);
    expect(answers.daysPerWeek).toBe(3);
    expect(answers.equipment).toEqual(["dumbbells"]);
    expect(answers.avoidExerciseIds).toEqual([EXERCISES.find((e) => e.name === "Push-Ups")!.id]);
    expect(understood.map((u) => u.field)).toEqual(expect.arrayContaining(["daysPerWeek", "equipment", "avoidExerciseIds"]));
  });

  it("reads a digit day count too", () => {
    expect(parseFreeTextSetup("training 4 days a week").answers.daysPerWeek).toBe(4);
  });

  it("ignores a day count outside the supported range", () => {
    expect(parseFreeTextSetup("I want to train 6 days a week").answers.daysPerWeek).toBeUndefined();
  });

  it("reads session length from minutes and common phrases", () => {
    expect(parseFreeTextSetup("I've got 45 minutes").answers.sessionMinutes).toBe(45);
    expect(parseFreeTextSetup("about half an hour").answers.sessionMinutes).toBe(30);
    expect(parseFreeTextSetup("an hour to spare").answers.sessionMinutes).toBe(60);
  });

  it("maps 'my first pull-up' to a strength goal with a pull-up emphasis, without being told the goal outright", () => {
    const { answers } = parseFreeTextSetup("I want my first pull-up");
    expect(answers.goal).toBe("strength");
    expect(answers.emphasis).toBe("pull_up");
  });

  it("maps goal phrases", () => {
    expect(parseFreeTextSetup("I want to build muscle").answers.goal).toBe("hypertrophy");
    expect(parseFreeTextSetup("just want to feel stronger").answers.goal).toBe("strength");
    expect(parseFreeTextSetup("easing back in after a break").answers.goal).toBe("general_fitness");
  });

  it("reads 'whole body' / 'full body' and 'suggest something for me' as general fitness, not nothing", () => {
    const result = parseFreeTextSetup("I want to work my whole body, suggest something for me");
    expect(result.answers.goal).toBe("general_fitness");
    expect(result.understood.find((u) => u.field === "goal")?.summary).toBe("Goal: General fitness");
    expect(parseFreeTextSetup("give me a full body workout").answers.goal).toBe("general_fitness");
    expect(parseFreeTextSetup("whatever you think is best").answers.goal).toBe("general_fitness");
    expect(parseFreeTextSetup("you decide for me").answers.goal).toBe("general_fitness");
  });

  it("recognises several equipment items in one sentence", () => {
    const { answers } = parseFreeTextSetup("I've got a barbell, a bench and a pull-up bar");
    expect(answers.equipment).toEqual(["barbell", "bench", "pull_up_bar"]);
  });

  it("never silently drops a mentioned limitation: tags it and keeps your own words", () => {
    const { answers, understood } = parseFreeTextSetup("my lower back has been sore lately");
    expect(answers.limitations).toEqual(["lower_back"]);
    expect(answers.limitationNote).toContain("lower back");
    expect(understood.some((u) => u.field === "limitations")).toBe(true);
  });

  it("never guesses training duration, kind or technique confidence from text", () => {
    const { answers } = parseFreeTextSetup("I've been lifting weights confidently for three years, 3 days a week");
    expect(answers.trainingDuration).toBeUndefined();
    expect(answers.trainingKind).toBeUndefined();
    expect(answers.techniqueConfidence).toBeUndefined();
  });

  it("keeps an avoid phrase it can't match to the library, instead of dropping it", () => {
    const { answers, understood } = parseFreeTextSetup("absolutely no burpees", LIBRARY);
    expect(answers.avoidExerciseIds).toBeUndefined();
    expect(answers.likesDislikes).toContain("burpees");
    expect(understood.some((u) => u.field === "likesDislikes")).toBe(true);
  });

  it("understands nothing from text with no recognisable answers", () => {
    expect(parseFreeTextSetup("hello there").understood).toEqual([]);
  });
});
