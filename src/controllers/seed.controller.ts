import type { Request, Response } from "express";
import { seedService } from "../services/seed.service";

export const seedController = async (req: Request, res: Response) => {

    try {

        const created = await seedService()

        if (!created) return

        res.status(201).json({
            ok: true,
            message: "seed executed",
            data: { ...created }
        })

    } catch (error) {

        res.status(500).json({
            ok: false,
            message: "Something went wrong"
        })
        console.log(error)
    }
}