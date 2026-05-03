import { getUserId } from "@/utils/getUserId.js";
import { sendValidationError } from "@/utils/validationError.js";
import { Request, Response } from "express";
import { createTaskSchema, updateTaskSchema } from "./tasks.schema.js";
import { taskService } from "./tasks.services.js";
import {
  AllTasksResponse,
  ApiResult,
  DeleteResponse,
  SingleTaskResponse,
} from "./tasks.types.js";

// create task controller
export async function createTask(
  req: Request,
  res: Response<ApiResult<SingleTaskResponse>>,
) {
  const userId = getUserId(req);
  const result = createTaskSchema.safeParse(req.body);
  if (!result.success) {
    return sendValidationError(res, result.error);
  }
  const task = await taskService.createTask(userId, result.data);
  return res.json({ success: true, data: { task } });
}

// update a task
export async function updateTask(
  req: Request,
  res: Response<ApiResult<SingleTaskResponse>>,
) {
  const userId = getUserId(req);
  const { publicId } = req.params as { publicId: string };
  const result = updateTaskSchema.safeParse(req.body);
  if (!result.success) {
    return sendValidationError(res, result.error);
  }
  const task = await taskService.updateTask(userId, publicId, result.data);
  return res.json({ success: true, data: { task } });
}

// delete a task
export async function deleteTask(
  req: Request,
  res: Response<ApiResult<DeleteResponse>>,
) {
  const userId = getUserId(req);
  const { publicId } = req.params as { publicId: string };
  const result = await taskService.deleteTask(publicId, userId);
  return res.json({
    success: true,
    data: result,
  });
}

// get a task by its id
export async function getTaskById(
  req: Request,
  res: Response<ApiResult<SingleTaskResponse>>,
) {
  const userId = getUserId(req);
  const { publicId } = req.params as { publicId: string };

  const task = await taskService.findTaskByPublicId(userId, publicId);

  return res.json({ success: true, data: { task } });
}

// get all the tasks of an user
export async function getUserTasks(
  req: Request,
  res: Response<ApiResult<AllTasksResponse>>,
) {
  const userId = getUserId(req);

  const result = await taskService.getUserTasks(userId);

  return res.json({ success: true, data: result });
}
