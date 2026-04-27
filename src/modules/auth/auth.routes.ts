// modules/auth/auth.routes.ts
import { Router, type Router as ExpressRouter } from "express";
import { catchAsync } from "@/utils/catchAsync.js";
import { authMiddleware } from "@/middlewares/auth.middleware.js";
import {
    register,
    login,
    getMe,
    getAllUsers,
    getUserById,
    updateUserName,
    deleteUser,
} from "./auth.controller.js";

const router: ExpressRouter = Router();

// Public routes
router.post("/register", catchAsync(register));
router.post("/login", catchAsync(login));

// Protected routes
router.get("/me", authMiddleware, catchAsync(getMe));
router.get("/users", authMiddleware, catchAsync(getAllUsers));
router.get("/users/:publicId", authMiddleware, catchAsync(getUserById));
router.patch("/users/:publicId", authMiddleware, catchAsync(updateUserName));
router.delete("/users/:publicId", authMiddleware, catchAsync(deleteUser));

export default router;