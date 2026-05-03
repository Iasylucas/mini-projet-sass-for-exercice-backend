import { authMiddleware } from "@/middlewares/auth.middleware.js";
import { catchAsync } from "@/utils/catchAsync.js";
import { Router, type Router as ExpressRouter } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  getUserTasks,
  updateTask,
} from "./tasks.controller.js";

const tasksRouter: ExpressRouter = Router();

tasksRouter.post("/", authMiddleware, catchAsync(createTask));
tasksRouter.patch("/:publicId", authMiddleware, catchAsync(updateTask));
tasksRouter.delete("/:publicId", authMiddleware, catchAsync(deleteTask));
tasksRouter.get("/:publicId", authMiddleware, catchAsync(getTaskById));
tasksRouter.get("/", authMiddleware, catchAsync(getUserTasks));

export default tasksRouter;
