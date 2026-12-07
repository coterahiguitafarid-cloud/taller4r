/**
 * Convierte un usuario de Prisma en la representación pública de la API.
 * Nunca expone el hash de la contraseña.
 */
export function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    currency: user.currency,
    baseBudget: user.baseBudget === null || user.baseBudget === undefined
      ? null
      : Number(user.baseBudget),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}
