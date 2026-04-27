// modules/auth/auth.service.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Prisma } from "@prisma/client";
import { env } from "@/config/env.js";
import { authRepository } from "./auth.repository.js";
import {
    RegisterInput,
    LoginInput,
    UserSafe,
    AuthResponse,
    JWTPayload,
    DeleteResponse,
} from "./auth.types.js";

// function to generate token
function generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: "7d"
    });
}

// function to verify if the user exists
async function verifyIfUserExists(publicId: string): Promise<UserSafe> {
    const user = await authRepository.findUserByPublicId(publicId);
    if (!user) {
        throw new Error("User not found");
    }
    return user;
}

// SERVICE EXPORT
export const authService = {
    // register a new user
    async register(data: RegisterInput) :Promise<AuthResponse> {
        const existingUser = await authRepository.findUserByEmailWithDeleted(data.email);

        if (existingUser) {
            if (existingUser.deletedAt) {
                throw new Error("This account was deleted. Contact support to reactivate it.");
            }
            throw new Error("Email already exists");
        }

        const hashedPassword = await bcrypt.hash(data.password, 12);

        try {
            const user = await authRepository.createUser({
                email: data.email,
                password: hashedPassword,
                name: data.name
            });

            const token = generateToken({
                publicId: user.publicId,
                email: user.email
            });

            return { user, token };
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new Error("Email already exists");
            }
            throw new Error("Failed to create user");
        }
    },

    // login
    async login(data: LoginInput): Promise<AuthResponse> {
        const user = await authRepository.findUserByEmail(data.email);

        if (!user) {
            throw new Error("Invalid email or password");
        }

        if (user.deletedAt) {
            throw new Error("Account has been deleted");
        }

        const isValidPassword = await bcrypt.compare(data.password, user.password);
        if (!isValidPassword) {
            throw new Error("Invalid email or password");
        }

        const token = generateToken({
            publicId: user.publicId,
            email: user.email
        });

        return {
            token,
            user: {
                publicId: user.publicId,
                email: user.email,
                name: user.name,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            }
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
    async updateUserName(publicId: string, data: { name?: string }): Promise<UserSafe> {
        await verifyIfUserExists(publicId);

        if (!data.name) {
            throw new Error("Name is required");
        }

        return authRepository.updateUserName(publicId, data.name);
    },

    // delete a user
    async deleteUser(publicId: string): Promise<DeleteResponse> {
        await verifyIfUserExists(publicId);
        await authRepository.softDeleteUser(publicId);
        return {
            success: true,
            message: "User deleted successfully"
        };
    }
};