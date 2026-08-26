import { describe, expect, it } from "vitest";
import { formatBusinessDate, getBusinessDate, isValidTimezone } from "@/lib/date";

describe("business dates", () => {
  it("uses group timezone instead of UTC day", () => {
    const instant = new Date("2026-08-24T16:30:00.000Z");
    expect(formatBusinessDate(getBusinessDate("Asia/Shanghai", instant))).toBe("2026-08-25");
  });

  it("rejects invalid IANA timezones", () => {
    expect(isValidTimezone("Asia/Shanghai")).toBe(true);
    expect(isValidTimezone("Mars/Olympus")).toBe(false);
  });
});
