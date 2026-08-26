import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const schema = readFileSync(resolve("prisma/schema.prisma"), "utf8");
const migration = readFileSync(
  resolve("prisma/migrations/202608250001_init/migration.sql"),
  "utf8",
);

describe("database invariants", () => {
  it("prevents duplicate points for the same problem on the same business date", () => {
    expect(schema).toContain("@@unique([userId, problemNumber, solvedDate])");
    expect(schema).toContain("@@unique([type, referenceType, referenceId])");
  });

  it("keeps the point ledger append-only and each group limited to two members", () => {
    expect(migration).toContain('CREATE TRIGGER "PointTransaction_append_only"');
    expect(migration).toContain('CREATE TRIGGER "GroupMember_limit_before_insert"');
    expect(migration).toContain(">= 2");
  });

  it("enforces one point per solved problem at database level", () => {
    expect(migration).toContain("\"type\" = 'SOLVE_PROBLEM' AND \"amount\" = 1");
    expect(migration).toContain("\"type\" = 'DELETE_PROBLEM' AND \"amount\" = -1");
  });
});
