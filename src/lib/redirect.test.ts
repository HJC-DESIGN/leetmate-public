import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "@/lib/redirect";

describe("safeRedirectPath", () => {
  it("keeps same-origin paths and blocks protocol-relative redirects", () => {
    expect(safeRedirectPath("/join/K8F3X2")).toBe("/join/K8F3X2");
    expect(safeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("https://evil.example")).toBe("/dashboard");
  });
});
