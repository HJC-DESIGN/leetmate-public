import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getBusinessDate } from "@/lib/date";
import { AppError } from "@/lib/errors";
import { assertGroupCanAcceptMember } from "@/lib/group-rules";
import { generateInviteCode } from "@/lib/invite-code";

export async function getUserGroup(userId: string) {
  return db.groupMember.findUnique({
    where: { userId },
    select: {
      joinedAt: true,
      group: {
        select: {
          id: true,
          name: true,
          inviteCode: true,
          timezone: true,
          createdAt: true,
          members: {
            orderBy: { joinedAt: "asc" },
            select: {
              joinedAt: true,
              user: { select: { id: true, username: true, avatar: true } },
            },
          },
        },
      },
    },
  });
}

export async function getInvitePreview(inviteCode: string) {
  return db.group.findUnique({
    where: { inviteCode: inviteCode.trim().toUpperCase() },
    select: {
      id: true,
      name: true,
      inviteCode: true,
      timezone: true,
      _count: { select: { members: true } },
    },
  });
}

export async function createGroup(input: { userId: string; name: string; timezone: string }) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inviteCode = generateInviteCode();
    try {
      return await db.$transaction(
        async (tx) => {
          const membership = await tx.groupMember.findUnique({ where: { userId: input.userId } });
          if (membership) throw new AppError("ALREADY_IN_GROUP", "你已经加入了一个双人小组");

          const group = await tx.group.create({
            data: {
              name: input.name,
              inviteCode,
              timezone: input.timezone,
              createdById: input.userId,
              members: { create: { userId: input.userId } },
            },
            select: { id: true, inviteCode: true, timezone: true },
          });

          await tx.dailyGoal.create({
            data: {
              userId: input.userId,
              targetCount: 2,
              effectiveFrom: getBusinessDate(group.timezone),
            },
          });
          return group;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error: unknown) {
      if (error instanceof AppError) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
      throw error;
    }
  }

  throw new AppError("CONFLICT", "邀请码生成冲突，请重试");
}

export async function joinGroup(input: { userId: string; inviteCode: string }) {
  try {
    return await db.$transaction(
      async (tx) => {
        const membership = await tx.groupMember.findUnique({ where: { userId: input.userId } });
        if (membership) throw new AppError("ALREADY_IN_GROUP", "你已经加入了一个双人小组");

        const group = await tx.group.findUnique({
          where: { inviteCode: input.inviteCode.trim().toUpperCase() },
          select: { id: true, timezone: true },
        });
        if (!group) throw new AppError("INVITE_NOT_FOUND", "没有找到这个邀请码");

        await tx.$queryRaw`SELECT "id" FROM "Group" WHERE "id" = ${group.id}::uuid FOR UPDATE`;
        const memberCount = await tx.groupMember.count({ where: { groupId: group.id } });
        assertGroupCanAcceptMember(memberCount);

        await tx.groupMember.create({ data: { groupId: group.id, userId: input.userId } });
        await tx.dailyGoal.create({
          data: {
            userId: input.userId,
            targetCount: 2,
            effectiveFrom: getBusinessDate(group.timezone),
          },
        });
        return group;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
    );
  } catch (error: unknown) {
    if (error instanceof AppError) throw error;
    if (error instanceof Error && error.message.includes("GROUP_FULL")) {
      throw new AppError("GROUP_FULL", "这个小组已经有两位成员了");
    }
    throw error;
  }
}
