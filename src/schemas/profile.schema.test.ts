import { describe, expect, it } from "vitest";
import { profileSchema } from "@/schemas/profile.schema";

describe("profile input", () => {
  it("accepts an HTTPS avatar URL or no avatar", () => {
    expect(profileSchema.parse({ username: "Alex", avatar: "" }).avatar).toBeNull();
    expect(profileSchema.safeParse({ username: "Alex", avatar: "https://example.com/a.png" }).success).toBe(true);
  });

  it("rejects malformed avatar URLs", () => {
    expect(profileSchema.safeParse({ username: "Alex", avatar: "local-file.png" }).success).toBe(false);
  });
});
