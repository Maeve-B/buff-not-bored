/** Plain-language labels for the needs form (S-008). Presentation only. */

import type { Emphasis, Gender, GymEquipment, JointStressTag, NeedsGoal, PregnancyStatus, TechniqueConfidence, TrainingDuration, TrainingKind } from "@buff-not-bored/domain";

export const GOAL_LABELS: Record<NeedsGoal, string> = {
  strength: "Get stronger",
  hypertrophy: "Build muscle",
  general_fitness: "General fitness",
};

export const EMPHASIS_LABELS: Record<Emphasis, string> = {
  glutes: "Glutes",
  core: "Core",
  pull_up: "Pull-up",
  hourglass: "Hourglass (glutes, shoulders, upper back)",
  inverted_triangle: "Inverted triangle (shoulders, chest, upper back)",
};

export const GENDER_LABELS: Record<Gender, string> = {
  female: "Female",
  male: "Male",
  nonbinary: "Non-binary",
  prefer_not_to_say: "Prefer not to say",
};

/**
 * Shown wherever generation is blocked by the pregnancy/post-natal question
 * (`pregnancyBlocks`). The "change your answer" link itself is rendered by
 * the blocked screen, not baked into this string (2026-12-23, coordinator
 * review: the review screen had no working link for it).
 */
export const PREGNANCY_ADVICE = "We'll point you to a doctor or a qualified pre/post-natal trainer instead of building a programme.";

export const PREGNANCY_STATUS_LABELS: Record<PregnancyStatus, string> = {
  none: "Neither",
  pregnant: "Pregnant",
  post_natal: "Post-natal",
};

export const DURATION_LABELS: Record<TrainingDuration, string> = {
  none: "I haven't started yet",
  under_2_months: "Less than 2 months",
  "2_to_12_months": "2 to 12 months",
  over_a_year: "A year or more",
};

export const KIND_LABELS: Record<TrainingKind, string> = {
  free_weights: "Free weights (barbells, dumbbells)",
  classes: "Fitness classes",
  cardio: "Mostly cardio",
  other_sport: "Another sport or activity",
};

export const TECHNIQUE_LABELS: Record<TechniqueConfidence, string> = {
  low: "Not confident yet",
  some: "Fairly confident",
  confident: "Confident",
};

export const EQUIPMENT_LABELS: Record<GymEquipment, string> = {
  barbell: "Barbell",
  rack: "Squat rack",
  dumbbells: "Dumbbells",
  kettlebell: "Kettlebell",
  bench: "Bench",
  cable: "Cable machine",
  machine: "Weight machines",
  pull_up_bar: "Pull-up bar",
  band: "Resistance bands",
  bodyweight: "Bodyweight",
};

export const LIMITATION_LABELS: Record<JointStressTag, string> = {
  knee: "Knee",
  lower_back: "Lower back",
  shoulder: "Shoulder",
  wrist: "Wrist",
  elbow: "Elbow",
  hip: "Hip",
};

export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
