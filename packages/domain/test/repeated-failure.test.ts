import { describe, expect, it } from "vitest";
import { hasConsecutiveHardFeedback } from "../src/engine/repeated-failure.js";

describe("hasConsecutiveHardFeedback (S-019, §6.6)", () => {
  it("is false with fewer than two sessions logged", () => {
    expect(hasConsecutiveHardFeedback([])).toBe(false);
    expect(hasConsecutiveHardFeedback(["failed"])).toBe(false);
    expect(hasConsecutiveHardFeedback(["too_hard"])).toBe(false);
  });

  it("is true for two 'failed' sessions in a row", () => {
    expect(hasConsecutiveHardFeedback(["failed", "failed"])).toBe(true);
  });

  it("is true for two 'too hard' sessions in a row", () => {
    expect(hasConsecutiveHardFeedback(["too_hard", "too_hard"])).toBe(true);
  });

  it("is true for a mix of 'too hard' and 'failed'", () => {
    expect(hasConsecutiveHardFeedback(["too_hard", "failed"])).toBe(true);
    expect(hasConsecutiveHardFeedback(["failed", "too_hard"])).toBe(true);
  });

  it("is false when only one of the last two sessions was hard", () => {
    expect(hasConsecutiveHardFeedback(["failed", "easy"])).toBe(false);
    expect(hasConsecutiveHardFeedback(["easy", "failed"])).toBe(false);
    expect(hasConsecutiveHardFeedback(["good", "too_hard"])).toBe(false);
  });

  it("only looks at the two most recent sessions, not the whole history", () => {
    expect(hasConsecutiveHardFeedback(["failed", "failed", "easy"])).toBe(false);
    expect(hasConsecutiveHardFeedback(["easy", "failed", "failed"])).toBe(true);
  });

  it("is false once feedback has recovered to 'hard' (one more rep would've done it) rather than 'too hard'/'failed'", () => {
    expect(hasConsecutiveHardFeedback(["failed", "hard"])).toBe(false);
  });
});
