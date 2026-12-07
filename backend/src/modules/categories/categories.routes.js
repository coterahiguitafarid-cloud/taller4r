import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { AppError } from '../../utils/AppError.js'

const router = Router()

const categorySchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio').max(60, 'Máximo 60 caracteres'),
  color: z.string().trim().max(20).optional().nullable(),
})

const categoryIdSchema = z.object({ id: z.string().min(1) })

function serializeCategory(category) {
  return {
    id: category.id,
    name: category.name,
    color: category.color,
    userId: category.userId,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  }
}

router.use(requireAuth)

router.get('/', asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const categories = await prisma.category.findMany({
    where: { userId: req.user.id },
    orderBy: { name: 'asc' },
  })
  res.json({ categories: categories.map(serializeCategory) })
}))

router.post('/', validate(categorySchema), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  try {
    const category = await prisma.category.create({
      data: { name: req.body.name, color: req.body.color ?? null, userId: req.user.id },
    })
    res.status(201).json({ category: serializeCategory(category) })
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, 'Ya existe una categoría con ese nombre')
    throw error
  }
}))

router.put('/:id', validate(categoryIdSchema, 'params'), validate(categorySchema), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const existing = await prisma.category.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!existing) throw new AppError(404, 'Categoría no encontrada')
  try {
    const category = await prisma.category.update({
      where: { id: existing.id },
      data: { name: req.body.name, color: req.body.color ?? null },
    })
    res.json({ category: serializeCategory(category) })
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, 'Ya existe una categoría con ese nombre')
    throw error
  }
}))

router.delete('/:id', validate(categoryIdSchema, 'params'), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const existing = await prisma.category.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!existing) throw new AppError(404, 'Categoría no encontrada')
  const txCount = await prisma.transaction.count({ where: { categoryId: existing.id, userId: req.user.id } })
  if (txCount > 0) throw new AppError(409, 'No puedes eliminar una categoría con transacciones asociadas')
  await prisma.budget.deleteMany({ where: { categoryId: existing.id, userId: req.user.id } })
  await prisma.category.delete({ where: { id: existing.id } })
  res.status(204).send()
}))

export default router
