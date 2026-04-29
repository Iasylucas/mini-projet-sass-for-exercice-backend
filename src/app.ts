import cors from "cors";
import express, { Application } from "express";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { router } from "./routes.js";

export const app: Application = express();

// global middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use(router);

// Error middleware
app.use(errorMiddleware);
