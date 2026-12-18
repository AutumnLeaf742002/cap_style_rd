import { AppError } from "../errors/app-error"
import { getHash } from "../helpers/get-hash.helper"
import { db } from "../prisma/db"

interface Props {
    nombres: string
    apellidos: string
    correo: string
    contrasena: string
    telefono: string
}

export const authService = async ({
    nombres,
    apellidos,
    correo,
    contrasena,
    telefono
}: Props) => {

    return await db.transaction(async (tx) => {

        const email_existence = await tx.orm.public.User.where({ correo }).first()

        if (email_existence) {
            throw new AppError("El correo ya existe", 409)
        }

        const client_rol = await tx.orm.public.Role
            .where({ codigo: "CLIENTE" })
            .first()

        if (!client_rol) {
            throw new Error("No existe el rol CLIENTE en la base de datos")
        }

        const new_user = {
            nombres,
            apellidos,
            correo,
            id_rol: client_rol.id_rol,
            hash_contrasena: getHash(contrasena)
        }

        const user_created = await tx.orm.public.User.create(new_user)

        return {
            nombres: user_created.nombres,
            apellidos: user_created.apellidos,
            correo: user_created.correo,
            telefono: user_created.telefono
        }
    })
}