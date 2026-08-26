import { describe, expect, it } from "vitest";
import { AppError } from "@/lib/errors";
import { assertSufficientPoints, SOLVE_PROBLEM_POINTS, sumPoints } from "@/lib/point-rules";

describe("point ledger rules", () => {
  it("awards exactly one point per solve and sums append-only entries", () => {
    expect(SOLVE_PROBLEM_POINTS).toBe(1);
    expect(sumPoints([{ amount: 1 }, { amount: -20 }, { amount: -1 }])).toBe(-20);
  });

  it("reports the exact point shortage", () => {
    expect(() => assertSufficientPoints(13, 20)).toThrowError(new AppError("INSUFFICIENT_POINTS", "积分还差 7 分"));
  });
});
