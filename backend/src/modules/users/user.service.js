import { AppError } from '../../utils/AppError.js'
import { serializeUser } from './user.serializer.js'

export async function getProfile(prisma, userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } })

  if (!user) {
    throw new AppError(404, 'Usuario no encontrado')
  }

  return serializeUser(user)
}

export async function updateProfile(prisma, userId, input) {
  const data = {}

  if (input.name !== undefined) {
    data.name = input.name
  }
  if (input.currency !== undefined) {
    data.currency = input.currency
  }
  if (input.baseBudget !== undefined) {
    data.baseBudget = input.baseBudget
  }

  if (Object.keys(data).length === 0) {
    throw new AppError(422, 'Envía al menos un campo para actualizar')
  }

  try {
    const user = await prisma.user.update({ where: { id: userId }, data })
    return serializeUser(user)
  } catch (error) {
    if (error.code === 'P2025') {
      throw new AppError(404, 'Usuario no encontrado')
    }
    throw error
  }
}
