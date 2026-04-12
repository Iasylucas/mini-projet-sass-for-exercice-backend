import { z } from "zod"

const emailSchema = z.preprocess(
        (val) => typeof val === "string" ? val.trim().toLowerCase() : val, z.string().email("Invalid email")
    )

const passwordSchema = z
                    .string()
                    .min(6, "Password to short, atleast 6 char")


export const registerSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
    name: z
        .string()
        .min(2, "Atleast two characteres")
}).refine(data => 
        data.password === data.confirmPassword,
    {
        error: "Passwords do not match",
        path: ["confirmPassword"],
    })

export const loginSchema = z.object({
    email: emailSchema,
    password: passwordSchema
})