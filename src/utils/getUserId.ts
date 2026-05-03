import { Request } from "express";

export function getUserId(req: Request): number {
  if (!req.user?.id) {
    throw new Error("Unauthorized");
  }
  return req.user.id;
}
