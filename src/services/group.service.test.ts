import { describe, expect, it } from "vitest";
import { AppError } from "@/lib/errors";
import { assertGroupCanAcceptMember } from "@/lib/group-rules";
import { generateInviteCode } from "@/lib/invite-code";

describe("group rules", () => {
  it("generates an unambiguous 6-character invite code", () => {
    expect(generateInviteCode(6, () => 0)).toBe("222222");
    expect(generateInviteCode()).toMatch(/^[A-Z0-9]{6}$/);
  });

  it("allows only two group members", () => {
    expect(() => assertGroupCanAcceptMember(1)).not.toThrow();
    expect(() => assertGroupCanAcceptMember(2)).toThrowError(AppError);
  });
});
