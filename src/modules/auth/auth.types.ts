// modules/auth/auth.types.ts
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { registerSchema, loginSchema } from "./auth.schema.js";

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const userSafeSelect = {
    publicId: true,
    email: true,
    name: true,
    createdAt: true,
    updatedAt: true,
} as const;


export type UserSafe = Prisma.UserGetPayload<{
    select: typeof userSafeSelect;
}>

export type JWTPayload = {
    publicId: string;
    email: string;
}

export type RegisterResponse = {
    user: UserSafe;
    token: string;
}

export type LoginResponse = {
    user: UserSafe;
    token: string;
}

export type DeleteResponse = {
    success: boolean;
    message: string;
}