// export {
//   AllUsersResponse,
//   ApiResponse,
//   ApiResult,
//   AuthResponse,
//   DeleteResponse,
//   JWTPayload,
//   LoginInput,
//   RegisterInput,
//   UserComplete,
//   userCompleteSelect,
//   //   LoginResponse,
//   //   RegisterResponse,
//   UserResponse,
//   UserSafe,
//   userSafeSelect,
// } from "@/shared/types/index.js";

import { Prisma } from "@/generated/prisma/client";
import { loginSchema, registerSchema } from "@/modules/auth/auth.schema.js";
import { z } from "zod";

export const userSafeSelect = {
  publicId: true,
  email: true,
  name: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const userCompleteSelect = {
  ...userSafeSelect,
  deletedAt: true,
  password: false,
} as const;

export const userSelectWithId = {
  id: true,
  ...userSafeSelect,
} as const;

export type UserSafe = Prisma.UserGetPayload<{
  select: typeof userSafeSelect;
}>;

export type UserComplete = Prisma.UserGetPayload<{
  select: typeof userCompleteSelect;
}>;

export type UserWithId = Prisma.UserGetPayload<{
  select: typeof userSelectWithId;
}>;

export type JWTPayload = {
  id: number;
  publicId: string;
  email: string;
  iat?: number;
  exp?: number;
};

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

export type ApiResult<T> = ApiResponse<T> | ApiError;

export interface AuthResponse {
  user: UserSafe;
  token: string;
}

// export interface LoginResponse {
//   user: UserSafe
//   token: string
// }

// export interface RegisterResponse {
//   user: UserSafe
//   token: string
// }

export interface UserResponse {
  user: UserSafe;
}

export interface AllUsersResponse {
  users: UserSafe[];
  total: number;
}

export interface DeleteResponse {
  success: boolean;
  message: string;
}
