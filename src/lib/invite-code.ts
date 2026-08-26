import { randomInt } from "node:crypto";

const INVITE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateInviteCode(length = 6, nextIndex = (max: number) => randomInt(max)) {
  if (length < 6 || length > 8) throw new RangeError("邀请码长度必须为 6 到 8 位");
  return Array.from({ length }, () => INVITE_ALPHABET[nextIndex(INVITE_ALPHABET.length)]).join("");
}
