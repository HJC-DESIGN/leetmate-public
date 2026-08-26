import "server-only";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";

export async function requireGroupMembership(userId: string, groupId?: string) {
  const membership = await db.groupMember.findUnique({
    where: { userId },
    select: { groupId: true, group: { select: { timezone: true } } },
  });

  if (!membership || (groupId && membership.groupId !== groupId)) {
    throw new AppError("FORBIDDEN", "你无权访问这个小组");
  }
  return membership;
}
