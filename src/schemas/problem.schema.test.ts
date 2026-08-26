import { describe, expect, it } from "vitest";
import { problemInputSchema } from "@/schemas/problem.schema";

const validProblem = {
  problemNumber: "146",
  problemTitle: "LRU Cache",
  problemSlug: "lru-cache",
  problemUrl: "https://leetcode.com/problems/lru-cache/",
  difficulty: "MEDIUM",
  solvedDate: "2026-08-25",
  note: "二刷",
};

describe("problem input", () => {
  it("coerces a valid manual check-in", () => {
    expect(problemInputSchema.parse(validProblem).problemNumber).toBe(146);
  });

  it("rejects invalid dates and non-positive problem numbers", () => {
    expect(problemInputSchema.safeParse({ ...validProblem, solvedDate: "2026-02-30" }).success).toBe(false);
    expect(problemInputSchema.safeParse({ ...validProblem, problemNumber: 0 }).success).toBe(false);
  });
});
