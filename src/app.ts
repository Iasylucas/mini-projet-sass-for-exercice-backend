<<<<<<< HEAD
import express, { Application } from "express"
import cors from "cors"
// import helmet from "helmet"
import { errorMiddleware } from "@/middlewares/error.middleware.js"
import authRoutes from "@/modules/auth/auth.routes.js"
=======
import cors from "cors";
import express, { Application } from "express";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { router } from "./routes.js";
>>>>>>> rescue-branch

export const app: Application = express();

<<<<<<< HEAD
// Middlewares globaux
// app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
 
// Routes
app.use("/api/auth", authRoutes)

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Error middleware (toujours APRÈS les routes)
app.use(errorMiddleware)

export default app
=======
// global middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use(router);

// Error middleware
app.use(errorMiddleware);
>>>>>>> rescue-branch
