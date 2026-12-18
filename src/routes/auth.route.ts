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

    check("nombres", "Los nombres son obligatorios")
        .notEmpty()
        .isLength({ min: 2, max: 50 })
        .withMessage("Los nombres deben tener entre 2 y 50 caracteres")
        .trim(),

    check("apellidos", "Los apellidos son obligatorios")
        .notEmpty()
        .isLength({ min: 2, max: 50 })
        .withMessage("Los apellidos deben tener entre 2 y 50 caracteres")
        .trim(),

    check("correo", "El correo electrónico es obligatorio")
        .notEmpty()
        .isEmail()
        .withMessage("El correo electrónico no es válido")
        .isLength({ max: 100 })
        .withMessage("El correo electrónico no puede superar los 100 caracteres")
        .normalizeEmail(),

    check("contrasena", "La contraseña es obligatoria")
        .notEmpty()
        .isLength({ min: 8, max: 50 })
        .withMessage("La contraseña debe tener entre 8 y 50 caracteres"),

    check("telefono", "El teléfono es obligatorio")
        .notEmpty()
        .isMobilePhone("any")
        .withMessage("El teléfono no es válido"),

    expressValidator

], registerController)

export default router