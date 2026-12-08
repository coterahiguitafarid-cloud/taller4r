import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { AppError } from '../../utils/AppError.js'

const router = Router()

const categorySchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio').max(60, 'Máximo 60 caracteres'),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  color: z.string().trim().max(20).optional().nullable(),
})

const categoryIdSchema = z.object({ id: z.string().min(1) })

function serializeCategory(category) {
  return {
    id: category.id,
    name: category.name,
    type: category.type,
    color: category.color,
    userId: category.userId,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  }
}

router.use(requireAuth)

/**
 * @openapi
 * /api/categories:
 *   get:
 *     summary: Listar categorías del usuario
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de categorías
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 categories:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Category'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     summary: Crear una categoría
 *     description: Crea una categoría de ingreso o gasto. El tipo por defecto es EXPENSE.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoryRequest'
 *           example:
 *             name: Alimentación
 *             type: EXPENSE
 *             color: '#454549'
 *     responses:
 *       201:
 *         description: Categoría creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 category:
 *                   $ref: '#/components/schemas/Category'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       409:
 *         description: Ya existe una categoría con ese nombre
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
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
      data: {
        name: req.body.name,
        type: req.body.type ?? 'EXPENSE',
        color: req.body.color ?? null,
        userId: req.user.id,
      },
    })
    res.status(201).json({ category: serializeCategory(category) })
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, 'Ya existe una categoría con ese nombre')
    throw error
  }
}))

/**
 * @openapi
 * /api/categories/{id}:
 *   put:
 *     summary: Actualizar una categoría
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID de la categoría
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoryRequest'
 *     responses:
 *       200:
 *         description: Categoría actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 category:
 *                   $ref: '#/components/schemas/Category'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: Ya existe una categoría con ese nombre
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     summary: Eliminar una categoría
 *     description: No permite eliminar categorías con transacciones asociadas. También elimina sus presupuestos.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID de la categoría
 *     responses:
 *       204:
 *         description: Categoría eliminada
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: La categoría tiene transacciones asociadas
 */
router.put('/:id', validate(categoryIdSchema, 'params'), validate(categorySchema), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const existing = await prisma.category.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!existing) throw new AppError(404, 'Categoría no encontrada')
  try {
    const category = await prisma.category.update({
      where: { id: existing.id },
      data: {
        name: req.body.name,
        type: req.body.type ?? existing.type,
        color: req.body.color ?? null,
      },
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
