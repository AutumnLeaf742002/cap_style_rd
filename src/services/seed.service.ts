import type { Models } from "../prisma/contract"
import { db } from "../prisma/db"
import type { Scalars } from "@prisma/orm-postgres/contract-types"

interface User {
    name: string
    email: string
    password: string
}

export const seedService = async () => {

    try {

        const result = await db.transaction(async (tx) => {

            await tx.orm.public.User.where({}).deleteAll()

            const userSeed1: User = {
                email: "admin@gmail.com",
                name: "Jon doe",
                password: "admin123"
            }

            const userSeed2: User = {
                email: "admin2@gmail.com",
                name: "Rosalin",
                password: "admin123"
            }

            const created = await tx.orm.public.User.createAll([userSeed1, userSeed2])

            return created
        })

        return result

    } catch (error) {

        console.error(error)
        return {}
    }
}