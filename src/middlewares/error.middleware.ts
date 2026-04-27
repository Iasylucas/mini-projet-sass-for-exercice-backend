import { ApiError } from "@/shared/types/index.js"
import { Request, Response, NextFunction } from "express"

export function errorMiddleware(
    error: unknown,
    req: Request,
    res: Response<ApiError>,
    next: NextFunction
) {
    console.error("[Error]", error)

    const sendError = (status: number, message: string) => {
        return res.status(status).json({
            success: false,
            error: message
        })
    }

    if (error instanceof Error) {
        const message = error.message

        if (message === "User not found") return sendError(404, message)
        if (message === "Email already exists") return sendError(409, message)
        if (message === "Invalid email or password") return sendError(401, message)
        if (message === "Account has been deleted") return sendError(403, message)
        if (message.includes("deleted")) return sendError(403, message)
        if (message === "Failed to create user") return sendError(500, message)

            
        return sendError(500, message)
    }

    return sendError(500, "Internal server error")
}