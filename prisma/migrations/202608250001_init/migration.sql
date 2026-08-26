-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "PointTransactionType" AS ENUM ('SOLVE_PROBLEM', 'DELETE_PROBLEM', 'REDEEM_REWARD', 'REFUND_REWARD', 'ADMIN_ADJUSTMENT', 'STREAK_BONUS', 'EVENT_REWARD');

-- CreateEnum
CREATE TYPE "PointReferenceType" AS ENUM ('PROBLEM_RECORD', 'REWARD_REDEMPTION', 'MANUAL_ADJUSTMENT', 'STREAK', 'EVENT');

-- CreateEnum
CREATE TYPE "RedemptionStatus" AS ENUM ('PENDING', 'FULFILLED', 'CANCELLED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "username" VARCHAR(40) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "avatar" VARCHAR(2048),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Group" (
    "id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "inviteCode" VARCHAR(8) NOT NULL,
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'Asia/Shanghai',
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GroupMember" (
    "id" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GroupMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProblemRecord" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "problemNumber" INTEGER NOT NULL,
    "problemTitle" VARCHAR(180) NOT NULL,
    "problemSlug" VARCHAR(180),
    "problemUrl" VARCHAR(2048),
    "difficulty" "Difficulty" NOT NULL,
    "solvedDate" DATE NOT NULL,
    "note" VARCHAR(1000),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProblemRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyGoal" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "targetCount" INTEGER NOT NULL DEFAULT 2,
    "effectiveFrom" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyGoal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PointTransaction" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "type" "PointTransactionType" NOT NULL,
    "amount" INTEGER NOT NULL,
    "referenceType" "PointReferenceType" NOT NULL,
    "referenceId" UUID NOT NULL,
    "description" VARCHAR(300) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PointTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reward" (
    "id" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "description" VARCHAR(500),
    "cost" INTEGER NOT NULL,
    "createdById" UUID NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardRedemption" (
    "id" UUID NOT NULL,
    "rewardId" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "redeemedById" UUID NOT NULL,
    "fulfilledById" UUID,
    "cost" INTEGER NOT NULL,
    "status" "RedemptionStatus" NOT NULL DEFAULT 'PENDING',
    "redeemedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fulfilledAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),

    CONSTRAINT "RewardRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Group_inviteCode_key" ON "Group"("inviteCode");

-- CreateIndex
CREATE INDEX "Group_createdById_idx" ON "Group"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "GroupMember_userId_key" ON "GroupMember"("userId");

-- CreateIndex
CREATE INDEX "GroupMember_groupId_joinedAt_idx" ON "GroupMember"("groupId", "joinedAt");

-- CreateIndex
CREATE UNIQUE INDEX "GroupMember_groupId_userId_key" ON "GroupMember"("groupId", "userId");

-- CreateIndex
CREATE INDEX "ProblemRecord_userId_solvedDate_idx" ON "ProblemRecord"("userId", "solvedDate");

-- CreateIndex
CREATE INDEX "ProblemRecord_groupId_solvedDate_idx" ON "ProblemRecord"("groupId", "solvedDate");

-- CreateIndex
CREATE INDEX "ProblemRecord_groupId_userId_solvedDate_idx" ON "ProblemRecord"("groupId", "userId", "solvedDate");

-- CreateIndex
CREATE UNIQUE INDEX "ProblemRecord_userId_problemNumber_solvedDate_key" ON "ProblemRecord"("userId", "problemNumber", "solvedDate");

-- CreateIndex
CREATE INDEX "DailyGoal_userId_effectiveFrom_idx" ON "DailyGoal"("userId", "effectiveFrom" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "DailyGoal_userId_effectiveFrom_key" ON "DailyGoal"("userId", "effectiveFrom");

-- CreateIndex
CREATE INDEX "PointTransaction_userId_createdAt_idx" ON "PointTransaction"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "PointTransaction_groupId_createdAt_idx" ON "PointTransaction"("groupId", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "PointTransaction_type_referenceType_referenceId_key" ON "PointTransaction"("type", "referenceType", "referenceId");

-- CreateIndex
CREATE INDEX "Reward_groupId_isActive_idx" ON "Reward"("groupId", "isActive");

-- CreateIndex
CREATE INDEX "Reward_createdById_idx" ON "Reward"("createdById");

-- CreateIndex
CREATE INDEX "RewardRedemption_groupId_redeemedAt_idx" ON "RewardRedemption"("groupId", "redeemedAt" DESC);

-- CreateIndex
CREATE INDEX "RewardRedemption_redeemedById_redeemedAt_idx" ON "RewardRedemption"("redeemedById", "redeemedAt" DESC);

-- CreateIndex
CREATE INDEX "RewardRedemption_rewardId_idx" ON "RewardRedemption"("rewardId");

-- AddForeignKey
ALTER TABLE "Group" ADD CONSTRAINT "Group_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupMember" ADD CONSTRAINT "GroupMember_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupMember" ADD CONSTRAINT "GroupMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProblemRecord" ADD CONSTRAINT "ProblemRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProblemRecord" ADD CONSTRAINT "ProblemRecord_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyGoal" ADD CONSTRAINT "DailyGoal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PointTransaction" ADD CONSTRAINT "PointTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PointTransaction" ADD CONSTRAINT "PointTransaction_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reward" ADD CONSTRAINT "Reward_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reward" ADD CONSTRAINT "Reward_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_rewardId_fkey" FOREIGN KEY ("rewardId") REFERENCES "Reward"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_redeemedById_fkey" FOREIGN KEY ("redeemedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_fulfilledById_fkey" FOREIGN KEY ("fulfilledById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Domain checks: the database rejects invalid values even if a caller bypasses UI validation.
ALTER TABLE "Group" ADD CONSTRAINT "Group_inviteCode_format_check"
CHECK ("inviteCode" ~ '^[A-Z0-9]{6,8}$');

ALTER TABLE "ProblemRecord" ADD CONSTRAINT "ProblemRecord_problemNumber_positive_check"
CHECK ("problemNumber" > 0);

ALTER TABLE "DailyGoal" ADD CONSTRAINT "DailyGoal_targetCount_range_check"
CHECK ("targetCount" BETWEEN 1 AND 99);

ALTER TABLE "PointTransaction" ADD CONSTRAINT "PointTransaction_amount_rule_check"
CHECK (
  ("type" = 'SOLVE_PROBLEM' AND "amount" = 1)
  OR ("type" = 'DELETE_PROBLEM' AND "amount" = -1)
  OR ("type" = 'REDEEM_REWARD' AND "amount" < 0)
  OR ("type" = 'REFUND_REWARD' AND "amount" > 0)
  OR ("type" = 'ADMIN_ADJUSTMENT' AND "amount" <> 0)
  OR ("type" IN ('STREAK_BONUS', 'EVENT_REWARD') AND "amount" > 0)
);

ALTER TABLE "Reward" ADD CONSTRAINT "Reward_cost_positive_check"
CHECK ("cost" > 0);

ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_cost_positive_check"
CHECK ("cost" > 0);

ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_status_timestamps_check"
CHECK (
  ("status" = 'PENDING' AND "fulfilledAt" IS NULL AND "fulfilledById" IS NULL AND "cancelledAt" IS NULL)
  OR ("status" = 'FULFILLED' AND "fulfilledAt" IS NOT NULL AND "fulfilledById" IS NOT NULL AND "cancelledAt" IS NULL)
  OR ("status" = 'CANCELLED' AND "fulfilledAt" IS NULL AND "fulfilledById" IS NULL AND "cancelledAt" IS NOT NULL)
);

-- Serialize joins for the same group, then enforce the product's hard two-member limit.
CREATE FUNCTION "enforce_group_member_limit"()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW."groupId"::text, 0));

  IF (SELECT COUNT(*) FROM "GroupMember" WHERE "groupId" = NEW."groupId") >= 2 THEN
    RAISE EXCEPTION USING
      ERRCODE = '23514',
      CONSTRAINT = 'GroupMember_group_capacity_check',
      MESSAGE = 'GROUP_FULL';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER "GroupMember_limit_before_insert"
BEFORE INSERT ON "GroupMember"
FOR EACH ROW
EXECUTE FUNCTION "enforce_group_member_limit"();

-- Point history is an append-only ledger. Corrections are separate reversing entries.
CREATE FUNCTION "protect_point_transaction_ledger"()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION USING
    ERRCODE = '55000',
    MESSAGE = 'POINT_LEDGER_IS_APPEND_ONLY';
END;
$$;

CREATE TRIGGER "PointTransaction_append_only"
BEFORE UPDATE OR DELETE ON "PointTransaction"
FOR EACH ROW
EXECUTE FUNCTION "protect_point_transaction_ledger"();

-- Supabase exposes the public schema through its Data API. No client-side policies are
-- created: the app connects as the database owner on the server and anonymous API roles
-- cannot read these tables.
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Group" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMember" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProblemRecord" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailyGoal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PointTransaction" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Reward" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RewardRedemption" ENABLE ROW LEVEL SECURITY;
