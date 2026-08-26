import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import {
  Difficulty,
  PointReferenceType,
  PointTransactionType,
  PrismaClient,
} from "../src/generated/prisma/client";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DIRECT_URL 或 DATABASE_URL 未配置，无法执行 seed。 ");
}

const db = new PrismaClient({ adapter: new PrismaPg(connectionString) });

const demoProblems = [
  [1, "Two Sum", "two-sum", Difficulty.EASY],
  [20, "Valid Parentheses", "valid-parentheses", Difficulty.EASY],
  [121, "Best Time to Buy and Sell Stock", "best-time-to-buy-and-sell-stock", Difficulty.EASY],
  [3, "Longest Substring Without Repeating Characters", "longest-substring-without-repeating-characters", Difficulty.MEDIUM],
  [15, "3Sum", "3sum", Difficulty.MEDIUM],
  [49, "Group Anagrams", "group-anagrams", Difficulty.MEDIUM],
  [102, "Binary Tree Level Order Traversal", "binary-tree-level-order-traversal", Difficulty.MEDIUM],
  [146, "LRU Cache", "lru-cache", Difficulty.MEDIUM],
  [200, "Number of Islands", "number-of-islands", Difficulty.MEDIUM],
  [206, "Reverse Linked List", "reverse-linked-list", Difficulty.EASY],
  [238, "Product of Array Except Self", "product-of-array-except-self", Difficulty.MEDIUM],
  [322, "Coin Change", "coin-change", Difficulty.MEDIUM],
  [42, "Trapping Rain Water", "trapping-rain-water", Difficulty.HARD],
  [76, "Minimum Window Substring", "minimum-window-substring", Difficulty.HARD],
  [124, "Binary Tree Maximum Path Sum", "binary-tree-maximum-path-sum", Difficulty.HARD],
] as const;

function businessDate(daysAgo: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysAgo));
}

async function main() {
  const passwordHash = await hash(process.env.SEED_DEMO_PASSWORD ?? "LeetMateDemo123!", 12);

  const [userA, userB] = await Promise.all([
    db.user.upsert({
      where: { email: "demo1@example.com" },
      update: { username: "Jianchao", passwordHash },
      create: { email: "demo1@example.com", username: "Jianchao", passwordHash },
    }),
    db.user.upsert({
      where: { email: "demo2@example.com" },
      update: { username: "Alex", passwordHash },
      create: { email: "demo2@example.com", username: "Alex", passwordHash },
    }),
  ]);

  const group = await db.group.upsert({
    where: { inviteCode: "LEET26" },
    update: { name: "Jianchao & Alex", timezone: "Asia/Shanghai" },
    create: {
      name: "Jianchao & Alex",
      inviteCode: "LEET26",
      timezone: "Asia/Shanghai",
      createdById: userA.id,
    },
  });

  await db.groupMember.createMany({
    data: [
      { groupId: group.id, userId: userA.id },
      { groupId: group.id, userId: userB.id },
    ],
    skipDuplicates: true,
  });

  await db.dailyGoal.createMany({
    data: [
      { userId: userA.id, targetCount: 3, effectiveFrom: businessDate(30) },
      { userId: userB.id, targetCount: 3, effectiveFrom: businessDate(30) },
    ],
    skipDuplicates: true,
  });

  const records = Array.from({ length: 30 }, (_, dayIndex) =>
    [userA, userB].flatMap((user, userIndex) => {
      const shouldSkip = userIndex === 0 ? dayIndex === 11 : dayIndex === 18;
      if (shouldSkip) return [];

      const count = (dayIndex + userIndex) % 4 === 0 ? 2 : 1;
      return Array.from({ length: count }, (_, problemIndex) => {
        const problem = demoProblems[(dayIndex * 2 + userIndex + problemIndex) % demoProblems.length];
        const sequence = dayIndex * 4 + userIndex * 2 + problemIndex + 1;
        const id = `20000000-0000-4000-8000-${sequence.toString(16).padStart(12, "0")}`;

        return {
          id,
          userId: user.id,
          groupId: group.id,
          problemNumber: problem[0],
          problemTitle: problem[1],
          problemSlug: problem[2],
          problemUrl: `https://leetcode.com/problems/${problem[2]}/`,
          difficulty: problem[3],
          solvedDate: businessDate(dayIndex),
          note: dayIndex % 5 === 0 ? "Demo：复盘关键思路" : null,
        };
      });
    }),
  ).flat();

  await db.problemRecord.createMany({ data: records, skipDuplicates: true });

  await db.pointTransaction.createMany({
    data: records.map((record, index) => ({
      id: `30000000-0000-4000-8000-${(index + 1).toString(16).padStart(12, "0")}`,
      userId: record.userId,
      groupId: record.groupId,
      type: PointTransactionType.SOLVE_PROBLEM,
      amount: 1,
      referenceType: PointReferenceType.PROBLEM_RECORD,
      referenceId: record.id,
      description: `完成 LeetCode #${record.problemNumber} ${record.problemTitle}`,
    })),
    skipDuplicates: true,
  });

  const rewards = [
    ["请喝奶茶", "任意一杯喜欢的奶茶", 20],
    ["免洗一次碗", "今天的碗交给队友", 15],
    ["一起看电影", "挑一部都想看的电影", 40],
    ["请吃一顿饭", "一起去想吃的餐厅", 50],
    ["周末散步", "不带电脑，散步一小时", 25],
    ["点一份甜品", "刷题后的甜味奖励", 30],
    ["一个小礼物", "由队友准备惊喜", 80],
    ["周末短途出游", "一起规划半日行程", 100],
    ["选择今晚的活动", "电影、游戏或散步任选", 35],
    ["神秘大奖", "由两个人提前约定", 120],
  ] as const;

  await db.reward.createMany({
    data: rewards.map(([name, description, cost], index) => ({
      id: `40000000-0000-4000-8000-${(index + 1).toString(16).padStart(12, "0")}`,
      groupId: group.id,
      name,
      description,
      cost,
      createdById: index % 2 === 0 ? userA.id : userB.id,
    })),
    skipDuplicates: true,
  });

  console.info("LeetMate demo seed 完成：demo1@example.com / demo2@example.com");
}

main()
  .then(async () => db.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await db.$disconnect();
    process.exitCode = 1;
  });
