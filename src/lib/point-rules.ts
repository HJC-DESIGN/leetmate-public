import { AppError } from "@/lib/errors";

export const SOLVE_PROBLEM_POINTS = 1;

export function sumPoints(entries: ReadonlyArray<{ amount: number }>) {
  return entries.reduce((total, entry) => total + entry.amount, 0);
}

export function assertSufficientPoints(balance: number, cost: number) {
  if (balance < cost) {
    throw new AppError("INSUFFICIENT_POINTS", `积分还差 ${cost - balance} 分`);
  }
}
