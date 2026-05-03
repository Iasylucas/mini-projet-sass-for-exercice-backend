import { Request, Response } from "express";
import { createTaskSchema } from "./tasks.schema.js";
import { ApiResult, SingleTaskResponse } from "./tasks.types.js";

// create task controller
export async function createTask(
  req: Request,
  res: Response<ApiResult<SingleTaskResponse>>,
) {
  const result = createTaskSchema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));
    return res.status(400).json({
      success: false,
      error: "Validatin failed",
      details,
    });
  }

  // const task = await taskService.createTask(result.data);
}
