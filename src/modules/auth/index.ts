// modules/auth/index.ts
export { default as authRoutes } from "./auth.routes.js";
export { authService } from "./auth.services.js";
export { authRepository } from "./auth.repository.js";
export { registerSchema, loginSchema } from "./auth.schema.js";
export type {
    RegisterInput,
    LoginInput,
    AuthResponse,
    JWTPayload,
    UserSafe,
    DeleteResponse
} from "./auth.types.js";