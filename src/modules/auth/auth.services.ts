import { prisma } from "@/config/prisma.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { Prisma } from "@prisma/client"
import { env } from "@/config/env.js"
import {
  RegisterInput,
  LoginInput,
  UserSafe,
  AuthResponse,
  JWTPayload,
  userSafeSelect,
  DeleteResponse,
} from "./auth.types.js"

// function to generate token
function generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: "7d"
    })
}

// function to formate userResponse
// function formateUserResponse(user: UserSafe): UserSafe {
//     return user
// }

// function to verify if the user exist
async function verifyIfUserExists(publicId: string): Promise<UserSafe> {
    const user = await prisma.user.findUnique({
        where: { publicId },
        select: userSafeSelect
    })

    if (!user) {
        throw new Error("User not found")
    }

    return user
}


// SERVICE EXPORT

export const authService = {
    // register a new user
    async register(data : RegisterInput ) {

        const existingUser = await prisma.user.findUnique({
            where: { email: data.email },
            select: { deletedAt: true }
        })

        if (existingUser) {
            if (existingUser.deletedAt) {
                throw new Error(
                    "This account was deleted. Contact support to reactivate it."
                )
            }
            throw new Error("Email already exists")
        }

        const hashedPassword = await bcrypt.hash(data.password, 12)

        try {
            const user = await prisma.user.create({
                data: {
                    email: data.email,
                    password: hashedPassword,
                    name: data.name
                },
                select: userSafeSelect,
            })

            const token = generateToken({
                publicId: user.publicId,
                email: user.email
            })

            return {user, token}
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new Error("Email already exists");
            }
            throw new Error("Failed to create user");
        }
    },

    // login

    async login(data: LoginInput): Promise<AuthResponse> {

        const user = await prisma.user.findUnique({
            where : { email: data.email }
        })

        if (!user) {
            throw new Error("Invalid email or password")
        }

        if (user.deletedAt) {
            throw new Error("Account has been deleted")
        }

        const isValidPassword = await bcrypt.compare(data.password, user.password)

        if (!isValidPassword) {
            throw new Error("Invalid email or password")
        }

        const token = generateToken({
            publicId: user.publicId,
            email: user.email
        })

        return {
            token,
            user: {
                publicId: user.publicId,
                email: user.email,
                name: user.name,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            }
        }
    },

    // get user by publicId
    async getUserByPublicId(publicId: string): Promise<UserSafe> {

        const user = await verifyIfUserExists(publicId)

        return user
    },

    // get all users
    async getAllUsers() {

        const users = await prisma.user.findMany({
            where: { deletedAt: null },
            select: userSafeSelect,
            orderBy: { createdAt: 'desc' }
        })

        return users
    },

    // update user name
    async updateUserName(publicId: string, data: { name?: string}): Promise<UserSafe> {

        await verifyIfUserExists(publicId)

        const updatedUser = await prisma.user.update({
            where: { publicId },
            data: { name: data.name },
            select: userSafeSelect
        })

        return updatedUser
    },

    // delete a user by Id
    async deleteUser(publicId: string): Promise<DeleteResponse> {

        await verifyIfUserExists(publicId)

        await prisma.user.update({
            where: { publicId },
            data: { deletedAt: new Date() }
        })

        return { 
            success: true,
            message: "User deleted successfully"
        } 
    }
}
