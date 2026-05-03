// modules/auth/auth.service.ts
import { env } from "@/config/env.js";
import { AUTH_ERRORS } from "@/constants/errorMessage.js";
import { Prisma } from "@/generated/prisma/client";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  InternalServerError,
  NotFoundError,
  UnauthorizedError,
} from "@/shared/error/error.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authRepository } from "./auth.repository.js";
import {
  AuthResponse,
  DeleteResponse,
  JWTPayload,
  LoginInput,
  RegisterInput,
  UserSafe,
} from "./auth.types.js";

// function to generate token
function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: "1h",
  });
}

// function to verify if the user exists
async function verifyIfUserExists(publicId: string): Promise<UserSafe> {
  const user = await authRepository.findUserByPublicId(publicId);
  if (!user) throw new NotFoundError(AUTH_ERRORS.USER_NOT_FOUND);
  return user;
}

// SERVICE EXPORT
export const authService = {
  // register a new user
  async register(data: RegisterInput): Promise<AuthResponse> {
    const existingUser = await authRepository.findUserByEmailWithDeleted(
      data.email,
    );

    if (existingUser) {
      if (existingUser.deletedAt) {
        throw new ForbiddenError(AUTH_ERRORS.ACCOUNT_DELETED);
      }
      throw new ConflictError(AUTH_ERRORS.EMAIL_EXISTS);
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    try {
      const user = await authRepository.createUser({
        email: data.email,
        password: hashedPassword,
        name: data.name,
      });

      const token = generateToken({
        id: user.id,
        publicId: user.publicId,
        email: user.email,
      });

      return { user, token };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError(AUTH_ERRORS.EMAIL_EXISTS);
      }
      throw new InternalServerError(AUTH_ERRORS.FAILED_CREATION);
    }
  },

  // login
  async login(data: LoginInput): Promise<AuthResponse> {
    const user = await authRepository.findUserByEmail(data.email);

    if (!user) {
      throw new UnauthorizedError(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    if (user.deletedAt) {
      throw new ForbiddenError(AUTH_ERRORS.ACCOUNT_DELETED);
    }

    const isValidPassword = await bcrypt.compare(data.password, user.password);
    if (!isValidPassword) {
      throw new UnauthorizedError(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    const token = generateToken({
      id: user.id,
      publicId: user.publicId,
      email: user.email,
    });

    return {
      token,
      user: {
        publicId: user.publicId,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  },

  // get user by publicId
  async getUserByPublicId(publicId: string): Promise<UserSafe> {
    return verifyIfUserExists(publicId);
  },

  // get all users
  async getAllUsers() {
    return authRepository.findAllActiveUsers();
  },

  // update user name
  async updateUserName(
    publicId: string,
    data: { name?: string },
  ): Promise<UserSafe> {
    await verifyIfUserExists(publicId);

    if (!data.name) {
      throw new BadRequestError(AUTH_ERRORS.REQUIRED_NAME);
    }

    return authRepository.updateUserName(publicId, data.name);
  },

  // delete a user
  async deleteUser(publicId: string): Promise<DeleteResponse> {
    await verifyIfUserExists(publicId);
    await authRepository.softDeleteUser(publicId);
    return {
      success: true,
      message: "User deleted successfully",
    };
  },
};
