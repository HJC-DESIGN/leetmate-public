import { describe, expect, it } from "vitest";
import { buildMonthGrid, monthBounds, parseMonthKey, shiftMonth } from "@/lib/calendar";

describe("calendar helpers", () => {
  it("builds a Monday-first leap-year month grid", () => {
    const grid = buildMonthGrid("2024-02", new Map([["2024-02-29", 4]]));
    expect(grid.filter(Boolean)).toHaveLength(29);
    expect(grid.find((day) => day?.date === "2024-02-29")?.count).toBe(4);
  });

  it("navigates across year boundaries", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });

  it("validates month inputs", () => {
    expect(parseMonthKey("2026-13", "2026-08")).toBe("2026-08");
    expect(monthBounds("2026-08").end.toISOString()).toBe("2026-09-01T00:00:00.000Z");
  });
});
