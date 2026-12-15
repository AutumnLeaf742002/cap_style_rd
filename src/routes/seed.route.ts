import { Router } from "express"
import { seedController } from "../controllers/seed.controller"

const router = Router()

router.post("/seed", seedController)

export default router