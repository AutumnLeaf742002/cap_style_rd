import type { Request, Response, NextFunction } from "express"
import { AppError } from "../errors/app-error"

export const errorHandler = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {

    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            ok: false,
            message: error.message
        })
    }

    console.error(error)

    return res.status(500).json({
        ok: false,
        message: "Error interno del servidor"
    })
}