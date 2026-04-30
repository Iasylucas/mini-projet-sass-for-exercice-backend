import { authRoutes } from "@/modules/auth";
import { Router } from "express";

export const router: Router = Router();

router.use("/api/auth/", authRoutes);
