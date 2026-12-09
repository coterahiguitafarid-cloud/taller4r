import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { AppError } from '../../utils/AppError.js'

const router = Router()
router.use(requireAuth)

const idParam = z.object({ id: z.string().min(1) })

const upsertSchema = z.object({
  categoryId: z.string().min(1, 'La categoría es obligatoria'),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100),
  limit: z.coerce.number().positive('El límite debe ser mayor a 0'),
})

const listSchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
})

function serialize(b) {
  return {
    id: b.id,
    month: b.month,
    year: b.year,
    limit: Number(b.limit),
    userId: b.userId,
    categoryId: b.categoryId,
    category: b.category ? { id: b.category.id, name: b.category.name, color: b.category.color } : undefined,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  }
}

/**
 * @openapi
 * /api/budgets:
 *   get:
 *     summary: Listar presupuestos mensuales
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         schema: { type: integer, minimum: 1, maximum: 12 }
 *       - in: query
 *         name: year
 *         schema: { type: integer, example: 2026 }
 *     responses:
 *       200:
 *         description: Lista de presupuestos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 budgets:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Budget'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   post:
 *     summary: Crear o actualizar un presupuesto
 *     description: Hace upsert por usuario, categoría, mes y año.
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BudgetRequest'
 *           example:
 *             categoryId: clx0a1b2c3d4e5f6g7h8i9j0
 *             month: 12
 *             year: 2026
 *             limit: 900000
 *     responses:
 *       201:
 *         description: Presupuesto guardado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 budget:
 *                   $ref: '#/components/schemas/Budget'
 *       400:
 *         description: Categoría inválida para este usuario
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(listSchema, 'query'), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const where = { userId: req.user.id }
  if (req.validatedQuery.month) where.month = req.validatedQuery.month
  if (req.validatedQuery.year) where.year = req.validatedQuery.year
  const budgets = await prisma.budget.findMany({ where, include: { category: true }, orderBy: [{ year: 'desc' }, { month: 'desc' }] })
  res.json({ budgets: budgets.map(serialize) })
}))

router.post('/', validate(upsertSchema), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const { categoryId, month, year, limit } = req.body
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId: req.user.id } })
  if (!category) throw new AppError(400, 'Categoría inválida para este usuario')
  const budget = await prisma.budget.upsert({
    where: { userId_categoryId_month_year: { userId: req.user.id, categoryId, month, year } },
    update: { limit },
    create: { userId: req.user.id, categoryId, month, year, limit },
    include: { category: true },
  })
  res.status(201).json({ budget: serialize(budget) })
}))

/**
 * @openapi
 * /api/budgets/{id}:
 *   put:
 *     summary: Actualizar el límite de un presupuesto
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [limit]
 *             properties:
 *               limit: { type: number, exclusiveMinimum: 0, example: 1000000 }
 *     responses:
 *       200:
 *         description: Presupuesto actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 budget:
 *                   $ref: '#/components/schemas/Budget'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     summary: Eliminar un presupuesto
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Presupuesto eliminado
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put('/:id', validate(idParam, 'params'), validate(upsertSchema.partial().extend({ limit: z.coerce.number().positive() })), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const existing = await prisma.budget.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!existing) throw new AppError(404, 'Presupuesto no encontrado')
  const budget = await prisma.budget.update({
    where: { id: existing.id },
    data: { limit: req.body.limit },
    include: { category: true },
  })
  res.json({ budget: serialize(budget) })
}))

router.delete('/:id', validate(idParam, 'params'), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const existing = await prisma.budget.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!existing) throw new AppError(404, 'Presupuesto no encontrado')
  await prisma.budget.delete({ where: { id: existing.id } })
  res.status(204).send()
}))

export default router
