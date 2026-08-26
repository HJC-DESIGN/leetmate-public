import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/schemas/auth.schema";

describe("auth schemas", () => {
  it("normalizes email before authentication", () => {
    const result = loginSchema.parse({ email: "  Demo@Example.COM ", password: "password123" });
    expect(result.email).toBe("demo@example.com");
  });

  it("rejects short passwords and usernames", () => {
    expect(registerSchema.safeParse({ email: "a@example.com", username: "A", password: "short" }).success).toBe(false);
  });
});
