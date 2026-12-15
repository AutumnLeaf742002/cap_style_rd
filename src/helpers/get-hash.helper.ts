import { hashSync, genSaltSync } from "bcrypt"

export const getHash = (password: string) => {

    const salt = genSaltSync()

    const hashed = hashSync(password, salt)

    return hashed
}