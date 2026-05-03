import { prisma } from "@/config/prisma.js";
import { TaskSafe, taskSafeSelect } from "./tasks.types";

export const taskRepository = {
  // create task
  async createTask(
    userId: number,
    data: { title: string; content?: string },
  ): Promise<TaskSafe> {
    return prisma.task.create({
      data: {
        title: data.title,
        content: data.content,
        userId,
      },
      select: taskSafeSelect,
    });
  },
  // find by publicId
  async findTaskByPublicId(publicId: string): Promise<TaskSafe | null> {
    return prisma.task.findUnique({
      where: { publicId, deletedAt: null },
      select: taskSafeSelect,
    });
  },
  // find all tasks by userId
  async findAllByUserId(userId: number): Promise<TaskSafe[]> {
    return prisma.task.findMany({
      where: { userId, deletedAt: null },
      select: taskSafeSelect,
      orderBy: { createdAt: "desc" },
    });
  },
  // update task
  async updateTask(
    publicId: string,
    data: { title?: string; content?: string; done?: boolean },
  ): Promise<TaskSafe> {
    return prisma.task.update({
      where: { publicId },
      data,
      select: taskSafeSelect,
    });
  },
  // delete task
  async deleteTask(publicId: string): Promise<TaskSafe> {
    return prisma.task.update({
      where: { publicId },
      data: { deletedAt: new Date() },
    });
  },
  // count task of an user
  async countByUserId(userId: number): Promise<number> {
    return prisma.task.count({
      where: { userId, deletedAt: null },
    });
  },
};
