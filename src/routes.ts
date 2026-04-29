import { Router } from "express";
import { authRoutes } from "./modules/auth";

export const router: Router = Router();

router.use("api/auth/", authRoutes);
