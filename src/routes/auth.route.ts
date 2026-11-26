import { Router } from "express";
import { loginController, registerController } from "../controllers/auth.controller.ts";
import { check } from "express-validator";
import { expressValidator } from "../middlewares/express-validator.middleware.ts";

const router = Router()

router.post("/login", [

    check("email", "El correo electrónico es obligatorio")
        .notEmpty()
        .isEmail()
        .withMessage("El correo electrónico no es válido"),

    check("password", "La contraseña es obligatoria")
        .notEmpty(),

    expressValidator

], loginController)

router.post("/register", [

    check("name", "El nombre es obligatio")
        .notEmpty()
        .isLength({ min: 4, max: 20 })
        .withMessage("El nombre debe tener entre 4 y 20 caracteres"),

    check("email", "El correo electrónico es obligatorio")
        .notEmpty()
        .isEmail()
        .withMessage("El correo electrónico no es válido")
        .isLength({ max: 100 })
        .withMessage("El correo electrónico debe contener menos de 100 caracteres"),

    check("password", "La contraseña es obligatoria")
        .notEmpty()
        .isLength({ min: 6, max: 16 })
        .withMessage("La contraseña debe tener entre 6 y 16 caracteres"),

    expressValidator

], registerController)

export default router