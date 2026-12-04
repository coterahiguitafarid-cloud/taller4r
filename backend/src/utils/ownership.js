import { prisma } from '../config/db.js'
import { httpError } from './http-error.js'

export async function requireOwnedCategory(categoryId, userId) {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId },
  })

  if (!category) throw httpError(404, 'Category not found')
  return category
}
