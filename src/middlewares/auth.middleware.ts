import { env } from "@/config/env.js";
import { JWTPayload } from "@/shared/types/index.js";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as unknown as JWTPayload;
    req.user = decoded;
    next();
  } catch {
    return res
      .status(401)
      .json({ error: "Unauthorized: Invalid or expired token" });
  }
}
