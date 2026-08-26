import { describe, expect, it } from "vitest";
import { calculateGroupStreak, calculateStreakSummary } from "@/lib/streak-rules";

const today = "2026-08-25";

describe("streak rules", () => {
  it("counts a one-day streak", () => {
    expect(calculateStreakSummary([today], today).current).toBe(1);
  });

  it("counts seven consecutive days", () => {
    const dates = ["2026-08-19", "2026-08-20", "2026-08-21", "2026-08-22", "2026-08-23", "2026-08-24", today];
    expect(calculateStreakSummary(dates, today)).toEqual({ current: 7, longest: 7, totalDays: 7 });
  });

  it("stops at a gap", () => {
    expect(calculateStreakSummary(["2026-08-22", "2026-08-24", today], today)).toEqual({ current: 2, longest: 2, totalDays: 3 });
  });

  it("keeps the streak when today has not been checked in yet", () => {
    expect(calculateStreakSummary(["2026-08-23", "2026-08-24"], today).current).toBe(2);
  });

  it("counts only dates completed by both members", () => {
    const result = calculateGroupStreak(
      [["2026-08-23", "2026-08-24", today], ["2026-08-22", "2026-08-24", today]],
      today,
    );
    expect(result).toEqual({ current: 2, longest: 2, totalDays: 2 });
  });
});
