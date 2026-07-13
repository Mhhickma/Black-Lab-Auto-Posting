import { describe, expect, it } from "vitest";
import { evaluateDuplicateStatus } from "../src/services/duplicates.js";

describe("duplicate status", () => {
  it("blocks cooldown, daily limit, and spacing", () => {
    const status = evaluateDuplicateStatus(
      {
        lastPostedAt: new Date("2026-07-10T12:00:00Z"),
        processing: false,
        postedSameDeal: false,
        commentPending: false,
        postsToday: 2,
        lastAnyPostAt: new Date("2026-07-13T11:30:00Z"),
      },
      new Date("2026-07-13T12:00:00Z"),
      45,
      2,
      60,
    );
    expect(status.postedWithinCooldown).toBe(true);
    expect(status.dailyLimitReached).toBe(true);
    expect(status.spacingBlocked).toBe(true);
  });
});
