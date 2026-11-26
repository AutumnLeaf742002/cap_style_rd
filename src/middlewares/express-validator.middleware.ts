import type { Request, Response } from "express"
import { validationResult } from "express-validator"

export const expressValidator = (req: Request, res: Response, next: () => void) => {

    const results = validationResult(req)

    if (!results.isEmpty()) {

        return res.status(400).json({
            ok: false,
            error: results.mapped()
        })
    }

    next()
}