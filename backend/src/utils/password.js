import bcrypt from 'bcryptjs'

const DEFAULT_SALT_ROUNDS = 12

function saltRounds() {
  const parsed = Number.parseInt(process.env.BCRYPT_SALT_ROUNDS || '', 10)
  return Number.isInteger(parsed) && parsed >= 10 && parsed <= 15 ? parsed : DEFAULT_SALT_ROUNDS
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, saltRounds())
}

export async function verifyPassword(plainPassword, passwordHash) {
  if (!passwordHash) {
    return false
  }
  return bcrypt.compare(plainPassword, passwordHash)
}
