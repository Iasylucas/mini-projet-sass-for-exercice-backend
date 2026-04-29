import authRouter from "@/modules/auth/auth.routes.js";
import { Router } from "express";

export const router: Router = Router();

router.use("/api/auth/", authRouter);
