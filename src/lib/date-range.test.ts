import { describe, expect, it } from "vitest";
import { addBusinessDays, formatBusinessDate, startOfBusinessMonth, startOfBusinessWeek } from "@/lib/date";

describe("statistics date ranges", () => {
  const date = new Date("2026-08-25T00:00:00.000Z");

  it("starts a week on Monday", () => {
    expect(formatBusinessDate(startOfBusinessWeek(date))).toBe("2026-08-24");
  });

  it("starts a month on its first day and shifts without local timezone effects", () => {
    expect(formatBusinessDate(startOfBusinessMonth(date))).toBe("2026-08-01");
    expect(formatBusinessDate(addBusinessDays(date, -29))).toBe("2026-07-27");
  });
});
