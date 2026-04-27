// src/types/express.d.ts
import { JWTPayload } from "@/shared/types/index.js";

declare global {
    namespace Express {
        interface Request {
            user?: JWTPayload;
        }
    }
}