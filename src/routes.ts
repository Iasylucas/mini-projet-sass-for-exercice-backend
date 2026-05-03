import { authRoutes } from "@/modules/auth";
import { taskRoutes } from "@/modules/tasks";
import { Router } from "express";

export const router: Router = Router();

router.use("/api/auth/", authRoutes);
router.use("/api/tasks/", taskRoutes);
