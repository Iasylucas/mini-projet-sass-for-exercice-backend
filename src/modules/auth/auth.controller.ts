import { Request, Response } from "express"
import { registerSchema, loginSchema } from "./auth.schema.js"
import { authService } from "./auth.services.js"


// register controller
export async function register( req: Request, res: Response) {
    const result = registerSchema.safeParse(req.body)

    if(!result.success) {
        const details = result.error.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message,
        }))
        return res.status(400).json({
            error: "Validation failed",
            details
        })
    }

    try {
        const { user, token } = await authService.register(result.data)
        return res.status(201).json({
            success: true,
            data: { user, token }
        })
    } catch ( error: unknown ) {
        const message = error instanceof Error ? error.message : "Internal server error"

        if (message === "Email already exists") {
            return res.status(409).json({ error: message })
        }
        if (message.includes("deleted")) {
            return res.status(403).json({ error: message })
        }

        return res.status(500).json({ error: message })
    }    
}

// login controller
async function login( req: Request, res: Response ) {
    const result = loginSchema.safeParse(req.body)

    if(!result.success) {
        const details = result.error.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message
        }))

        return res.status(400).json({
            error:  "validation failed",
            details
        })
    }

    try {
        const { user, token } = await authService.login(result.data)
        return res.status(200).json({
            success: true,
            data: { user, token }
        })
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Internal server error"
        if (message === "Invalid email or password") {
            return res.status(401).json({ error: message });
        }
        if (message === "Account has been deleted") {
            return res.status(403).json({ error: message });
        }
        return res.status(500).json({ error: message})
    }
}

// get connected user by public id
async function getMe( req: Request, res: Response ) {
    const publicId = req.user?.publicId

    if(!publicId) {
        return res.status(401).json({ error: "Unauthorized "})
    }

    try {
        const user = await authService.getUserByPublicId(publicId)
        return res.json({
            success: true,
            data: { user }
        })
    } catch ( error: unknown ) {
        const message = error instanceof Error ? error.message : "Internal server error"
        if (message === "User not found") {
        return res.status(404).json({ error: message });
      }
        return res.status(500).json({ error: message });
    }
}

// get all user
async function getAllUsers( req: Request, res: Response) {
    try {
      const users = await authService.getAllUsers();
      return res.json({
        success: true,
        data: { users, total: users.length },
      });
    } catch (error: unknown) {
      return res.status(500).json({ error: "Internal server error" });
    }
}

// get user by publicId
async function getUserById( req: Request, res: Response ) {
    const { publicId } = req.params as { publicId: string }

    try {
      const user = await authService.getUserByPublicId(publicId);
      return res.json({
        success: true,
        data: { user },
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Internal server error";
      if (message === "User not found") {
        return res.status(404).json({ error: message });
      }
      return res.status(500).json({ error: message});
    }
}

// update the name of an user
async function updateUserName( req: Request, res: Response ) {
    const { publicId } = req.params as { publicId: string}
    const { name } = req.body

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        error: "Validation failed",
        details: [{ field: "name", message: "Name must be at least 2 characters" }],
      });
    }

    try {
        const updatedUser = await authService.updateUserName( publicId, { name })
        return res.json({
            success: true,
            data: { user: updatedUser },
        })
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Internal server error";
      if (message === "User not found") {
        return res.status(404).json({ error: message });
      }
      return res.status(500).json({ error: message})
    }
}

// delete a user
async function deleteUser( req: Request, res: Response ) {
    const { publicId } = req.params as { publicId: string}

    try {
        const result = await authService.deleteUser(publicId);
        return res.json({
        success: true,
        data: result,
        })
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Internal server error";
      if (message === "User not found") {
        return res.status(404).json({ error: message });
      }
      return res.status(500).json({ error: message });
    }
  }

