import { AppError } from "@/lib/errors";

export function assertGroupCanAcceptMember(memberCount: number) {
  if (memberCount >= 2) throw new AppError("GROUP_FULL", "这个小组已经有两位成员了");
}
