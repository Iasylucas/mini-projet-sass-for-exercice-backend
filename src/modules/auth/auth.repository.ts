// modules/auth/auth.repository.ts
import { prisma } from "@/config/prisma.js";
import { Prisma } from "@prisma/client";
import { userSafeSelect, type UserSafe } from "./auth.types.js";

export const authRepository = {

    async findUserByEmailWithDeleted(email: string) {
        return prisma.user.findUnique({
            where: { email },
            select: { deletedAt: true }
        });
    },


    async findUserByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email }
        });
    },

    async findUserByPublicId(publicId: string): Promise<UserSafe | null> {
        return prisma.user.findUnique({
            where: { publicId },
            select: userSafeSelect
        });
    },

    async createUser(data: { email: string; password: string; name: string }) {
        return prisma.user.create({
            data: {
                email: data.email,
                password: data.password,
                name: data.name
            },
            select: userSafeSelect
        });
    },

    async findAllActiveUsers() {
        return prisma.user.findMany({
            where: { deletedAt: null },
            select: userSafeSelect,
            orderBy: { createdAt: 'desc' }
        });
    },

    async updateUserName(publicId: string, name: string) {
        return prisma.user.update({
            where: { publicId },
            data: { name },
            select: userSafeSelect
        });
    },

    async softDeleteUser(publicId: string) {
        return prisma.user.update({
            where: { publicId },
            data: { deletedAt: new Date() }
        });
    },

    async existsByPublicId(publicId: string): Promise<boolean> {
        const user = await prisma.user.findUnique({
            where: { publicId },
            select: { publicId: true }
        });
        return user !== null;
    }
};

