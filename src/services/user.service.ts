import "server-only";
import { db } from "@/lib/db";

export function updateProfile(userId: string, data: { username: string; avatar: string | null }) {
  return db.user.update({ where: { id: userId }, data, select: { id: true, username: true, avatar: true } });
}
