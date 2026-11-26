import type { Response, Request } from "express"

// POST /api/auth/login
export const loginController = async (req: Request, res: Response) => {

    const {email, password} = req.body

    res.status(200).json({
        ok: true,
        endpoint: "/login",
        data: {email, password}
    })
}

// POST /api/auth/register
export const registerController = async (req: Request, res: Response) => {

    const { name, email, password } = req.body

    res.status(200).json({
        ok: true,
        endpoint: "/register",
        data: { name, email, password }
    })
}