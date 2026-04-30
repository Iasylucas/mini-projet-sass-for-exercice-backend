// modules/auth/index.ts
export { authRepository } from "./auth.repository.js";
export { default as authRoutes } from "./auth.routes.js";
export { loginSchema, registerSchema } from "./auth.schema.js";
export { authService } from "./auth.services.js";
export type {
  AuthResponse,
  DeleteResponse,
  JWTPayload,
  LoginInput,
  RegisterInput,
  UserSafe,
} from "./auth.types.js";
