
import type { Request, Response } from "express"
import { seedService } from "../services/seed.service"

export const seedController = async (req: Request, res: Response) => {

    // Este endpoint solo debe estar disponible en desarrollo.
    if (process.env.NODE_ENV === "production") {
        return res.status(404).json({
            ok: false,
            message: "Endpoint not found"
        })
    }

    try {

        const result = await seedService()

        return res.status(200).json({
            ok: true,
            message: "Seed executed successfully",
            data: result
        })

    } catch (error) {

        console.error("Seed error:", error)

        return res.status(500).json({
            ok: false,
            message: "An error occurred while executing the seed"
        })
    }
}
