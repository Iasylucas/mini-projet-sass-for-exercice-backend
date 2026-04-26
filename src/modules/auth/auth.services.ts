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
} from "./auth.types.js"

// function to generate token
function generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: "7d"
    })
}

// function to formate userResponse
function formateUserResponse(user: UserSafe): UserSafe {
    return user
}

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
    async register(data : RegisterInput ) {

        const existingUser = await prisma.user.findUnique({
            where: { email: data.email }
        })

        if ( existingUser && existingUser.deletedAt ) {
            throw new Error("This account was deleted. Contact support to reactivate it.")
        }

        const hashedPassword = await bcrypt.hash(data.password, 12)
        try {
            const user = await prisma.user.create({
                data: {
                    email: data.email,
                    password: hashedPassword,
                    name: data.name
                },
                select: {
                    publicId: true,
                    email: true,
                    name: true,
                    createdAt: true
                }
            })


            const token = jwt.sign(
                {
                    publicId: user.publicId,
                    email: user.email
                },
                env.JWT_SECRET,
                {
                    expiresIn: "7d"
                }
            )
            return {user, token}
        }

        catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new Error("Email already exists");
            }
            throw new Error("Failed to create user");
        }
    },

    async login(data: LoginInput) {

        const user = await prisma.user.findUnique({
            where : { email: data.email }
        })

        if (!user) {
            throw new Error("Invalid email or password")
        }

        if (user && user.deletedAt) {
            throw new Error("Account has been deleted")
        }

        const isValidPassword = await bcrypt.compare(data.password, user.password)
        if (!isValidPassword) {
            throw new Error("Invalid email or password")
        }

        const token = jwt.sign(
            {
                publicId: user.publicId,
                email: user.email
            },
            env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        )

        return {
            token,
            user: {
                publicId: user.publicId,
                email: user.email,
                name: user.name,
                createdAt: user.createdAt,
            }
        }
    },

    async getUserByPublicId(publicId: string) {

        const user = await prisma.user.findUnique({
            where: { publicId },
            select: {
                    publicId: true,
                    email: true,
                    name: true,
                    createdAt: true,
                    updatedAt: true,
            }
        })

        if (!user) {
            throw new Error("User not found")
        }

        return user
    },

    async getAllUsers() {

        const users = await prisma.user.findMany({
            where: { deletedAt: null },
            select: {
                publicId: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return users
    },

    async updateUserName(publicId: string, data: { name?: string}) {

        await verifyIfUserExist(publicId)

        const updatedUser = await prisma.user.update({
            where: { publicId },
            data: { name: data.name },
            select: {
                publicId: true,
                name: true,
                updatedAt: true,
                email: true,
            }
        })

        return updatedUser
    },

    async deletedUser(publicId: string) {

        await verifyIfUserExist(publicId)

        const deleteUser = await prisma.user.update({
            where: { publicId },
            data: { deletedAt: new Date() }
        })

        return { succes: true }
    }
}
