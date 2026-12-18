import type { Response, Request } from "express"
import { authService } from "../services/auth.service"

// POST /api/auth/login
export const loginController = async (req: Request, res: Response) => {

    const { email, password } = req.body

    res.status(200).json({
        ok: true,
        endpoint: "/login",
        data: { email, password }
    })
}

// POST /api/auth/register
export const registerController = async (req: Request, res: Response) => {

    const result = await authService(req.body)

    return res.status(201).json({
        ok: true,
        data: result
    })
}