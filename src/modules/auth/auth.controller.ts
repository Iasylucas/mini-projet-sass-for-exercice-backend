import { Request, Response } from "express"
import { registerSchema, loginSchema } from "./auth.schema.js"
import { authService } from "./auth.services.js"
import { AllUsersResponse, ApiResult, AuthResponse, DeleteResponse, UserResponse } from "./auth.types.js"


// register controller
export async function register( req: Request, res: Response<ApiResult<AuthResponse>> ) {
    const result = registerSchema.safeParse(req.body)

    if(!result.success) {
        const details = result.error.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message,
        }))
        return res.status(400).json({
            success: false,
            error: "Validation failed",
            details
        })
    }

    const { user, token } = await authService.register(result.data)
    return res.status(201).json({
        success: true,
        data: { user, token }
    }) 
}

// login controller
export async function login( req: Request, res: Response<ApiResult<AuthResponse>> ) {
    const result = loginSchema.safeParse(req.body)

    if(!result.success) {
        const details = result.error.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message
        }))

        return res.status(400).json({
            success: false,
            error:  "validation failed",
            details
        })
    }

    const { user, token } = await authService.login(result.data)
    return res.status(200).json({
        success: true,
        data: { user, token }
    })
}

// get connected user by public id
export async function getMe( req: Request, res:  Response<ApiResult<UserResponse>> ) {
    const publicId = req.user?.publicId

    if(!publicId) {
        return res.status(401).json({
            success: false,
             error: "Unauthorized "
            })
    }

    const user = await authService.getUserByPublicId(publicId)
    return res.json({
        success: true,
        data: { user }
    })
}

// get all user
export async function getAllUsers( req: Request, res:  Response<ApiResult<AllUsersResponse>>) {
    const users = await authService.getAllUsers();
    return res.json({
    success: true,
    data: { users, total: users.length },
    });
}

// get user by publicId
export async function getUserById( req: Request, res: Response<ApiResult<UserResponse>> ) {
    const { publicId } = req.params as { publicId: string }

    const user = await authService.getUserByPublicId(publicId);
    return res.json({
    success: true,
    data: { user },
    });
}

// update the name of an user
export async function updateUserName( req: Request, res: Response<ApiResult<UserResponse>> ) {
    const { publicId } = req.params as { publicId: string}
    const { name } = req.body

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: [{ field: "name", message: "Name must be at least 2 characters" }],
      });
    }

    const updatedUser = await authService.updateUserName( publicId, { name })
    return res.json({
        success: true,
        data: { user: updatedUser },
    })
}

// delete a user
export async function deleteUser( req: Request, res: Response<ApiResult<DeleteResponse>> ) {
    const { publicId } = req.params as { publicId: string}

        const result = await authService.deleteUser(publicId);
        return res.json({
        success: true,
        data: result,
        })
}

