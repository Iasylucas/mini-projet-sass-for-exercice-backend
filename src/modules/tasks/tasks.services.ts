import { AUTH_ERRORS, TASK_ERRORS } from "@/constants/errorMessage";
import { Prisma } from "@/generated/prisma/client";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "@/shared/error/error";
import { taskRepository } from "./tasks.repository";
import {
  AllTasksResponse,
  CreateTaskInput,
  DeleteResponse,
  TaskSafe,
  UpdateTaskInput,
} from "./tasks.types";

// function to verify if the task exist
async function verifyIfTaskExist(publicId: string): Promise<TaskSafe> {
  const task = await taskRepository.findTaskByPublicId(publicId);
  if (!task) throw new NotFoundError(TASK_ERRORS.NOT_FOUND);
  return task;
}

// SERVICE EXPORT
export const taskService = {
  // create a task
  async createTask(userId: number, data: CreateTaskInput): Promise<TaskSafe> {
    try {
      const task = await taskRepository.createTask(userId, data);
      return task;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError(TASK_ERRORS.EXISTING_TASK);
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2003"
      ) {
        throw new NotFoundError(AUTH_ERRORS.USER_NOT_FOUND);
      }

      throw error;
    }
  },
  // find task by publicId
  async findTaskByPublicId(
    userId: number,
    publicId: string,
  ): Promise<TaskSafe> {
    const task = await verifyIfTaskExist(publicId);
    if (userId !== task.userId)
      throw new UnauthorizedError(TASK_ERRORS.UNAUTHORIZED);
    return task;
  },
  // find all tasks of an user
  async getUserTasks(userId: number): Promise<AllTasksResponse> {
    const [tasks, total] = await Promise.all([
      taskRepository.findAllByUserId(userId),
      taskRepository.countByUserId(userId),
    ]);
    return { tasks, total };
  },
  // update a task
  async updateTask(
    userId: number,
    publicId: string,
    data: UpdateTaskInput,
  ): Promise<TaskSafe> {
    const task = await verifyIfTaskExist(publicId);
    if (task.userId !== userId)
      throw new UnauthorizedError(TASK_ERRORS.UNAUTHORIZED);
    const updatedTask = await taskRepository.updateTask(publicId, data);
    return updatedTask;
  },
  // delete task
  async deleteTask(publicId: string, userId: number): Promise<DeleteResponse> {
    const task = await verifyIfTaskExist(publicId);
    if (task.userId !== userId)
      throw new UnauthorizedError(TASK_ERRORS.UNAUTHORIZED);
    await taskRepository.deleteTask(publicId);
    return {
      message: "Task deleted successfully",
    };
  },
};
