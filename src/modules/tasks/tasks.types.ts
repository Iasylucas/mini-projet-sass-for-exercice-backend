import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";
import { createTaskSchema, updateTaskSchema } from "./tasks.schema";

export const taskSafeSelect = {
  publicId: true,
  userId: true,
  title: true,
  content: true,
  done: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const taskSafeCompleteSelect = {
  ...taskSafeSelect,
  deletedAt: true,
} as const;

export type TaskSafe = Prisma.TaskGetPayload<{
  select: typeof taskSafeSelect;
}>;

export type TaskComplete = Prisma.TaskGetPayload<{
  select: typeof taskSafeCompleteSelect;
}>;

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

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

export interface SingleTaskResponse {
  task: TaskSafe;
}

export interface AllTasksResponse {
  tasks: TaskSafe[];
  total: number;
}

export interface DeleteResponse {
  success: boolean;
  message: string;
}
