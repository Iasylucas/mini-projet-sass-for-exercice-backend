// modules/auth/auth.routes.ts
import { authMiddleware } from "@/middlewares/auth.middleware.js";
import { catchAsync } from "@/utils/catchAsync.js";
import { Router, type Router as ExpressRouter } from "express";
import {
  deleteUser,
  getAllUsers,
  getMe,
  getUserById,
  login,
  register,
  updateUserName,
} from "./auth.controller.js";

const authRouter: ExpressRouter = Router();

// Public routes
authRouter.post("/register", catchAsync(register));
authRouter.post("/login", catchAsync(login));

// Protected routes
authRouter.get("/me", authMiddleware, catchAsync(getMe));
authRouter.get("/users", authMiddleware, catchAsync(getAllUsers));
authRouter.get("/users/:publicId", authMiddleware, catchAsync(getUserById));
authRouter.patch(
  "/users/:publicId",
  authMiddleware,
  catchAsync(updateUserName),
);
authRouter.delete("/users/:publicId", authMiddleware, catchAsync(deleteUser));

export default authRouter;
