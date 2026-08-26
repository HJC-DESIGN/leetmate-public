export type AppErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "ALREADY_IN_GROUP"
  | "GROUP_FULL"
  | "INVITE_NOT_FOUND"
  | "DUPLICATE_RECORD"
  | "INSUFFICIENT_POINTS"
  | "NOT_FOUND"
  | "CONFLICT";

export class AppError extends Error {
  constructor(
    public readonly code: AppErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}
