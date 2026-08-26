import { describe, expect, it } from "vitest";
import { AppError } from "@/lib/errors";
import { assertPartnerCanFulfill, assertPendingRedemption, redemptionPointAmount, refundPointAmount } from "@/lib/reward-rules";

describe("reward redemption rules", () => {
  it("deducts and refunds the exact snapshotted cost", () => {
    expect(redemptionPointAmount(20)).toBe(-20);
    expect(refundPointAmount(20)).toBe(20);
  });

  it("only transitions pending redemptions", () => {
    expect(() => assertPendingRedemption("PENDING")).not.toThrow();
    expect(() => assertPendingRedemption("FULFILLED")).toThrowError(AppError);
  });

  it("requires the partner to confirm fulfillment", () => {
    expect(() => assertPartnerCanFulfill("user-a", "user-b")).not.toThrow();
    expect(() => assertPartnerCanFulfill("user-a", "user-a")).toThrowError(AppError);
  });
});
