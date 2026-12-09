import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { AppError } from '../../utils/AppError.js'

const router = Router()
router.use(requireAuth)

const idParam = z.object({ id: z.string().min(1) })

const createSchema = z.object({
  amount: z.coerce.number().positive('El monto debe ser mayor a 0'),
  description: z.string().trim().max(200).optional().nullable(),
  date: z.coerce.date({ message: 'Fecha inválida' }),
  type: z.enum(['INCOME', 'EXPENSE']),
  categoryId: z.string().min(1, 'La categoría es obligatoria'),
})

const updateSchema = createSchema.partial().refine((v) => Object.keys(v).length > 0, 'Envía al menos un campo')

const listSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  categoryId: z.string().optional(),
  search: z.string().trim().max(100).optional(),
})

function serialize(tx) {
  return {
    id: tx.id,
    amount: Number(tx.amount),
    description: tx.description,
    date: tx.date,
    type: tx.type,
    categoryId: tx.categoryId,
    userId: tx.userId,
    createdAt: tx.createdAt,
    updatedAt: tx.updatedAt,
    category: tx.category ? { id: tx.category.id, name: tx.category.name, color: tx.category.color } : undefined,
  }
}

async function ensureCategory(prisma, userId, categoryId) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } })
  if (!category) throw new AppError(400, 'Categoría inválida para este usuario')
  return category
}

/**
 * @openapi
 * /api/transactions:
 *   get:
 *     summary: Listar transacciones con filtros
 *     description: Permite filtrar por rango de fechas, tipo, categoría y texto de la descripción.
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date }
 *         description: Fecha inicial (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date }
 *         description: Fecha final (YYYY-MM-DD)
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [INCOME, EXPENSE] }
 *       - in: query
 *         name: categoryId
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Búsqueda parcial e insensible a mayúsculas
 *     responses:
 *       200:
 *         description: Lista de transacciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 transactions:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Transaction'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   post:
 *     summary: Crear una transacción
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionRequest'
 *           example:
 *             amount: 185000
 *             description: Mercado semanal
 *             date: '2026-12-03'
 *             type: EXPENSE
 *             categoryId: clx0a1b2c3d4e5f6g7h8i9j0
 *     responses:
 *       201:
 *         description: Transacción creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 transaction:
 *                   $ref: '#/components/schemas/Transaction'
 *       400:
 *         description: Categoría inválida para este usuario
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(listSchema, 'query'), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const { from, to, type, categoryId, search } = req.validatedQuery
  const where = { userId: req.user.id }
  if (type) where.type = type
  if (categoryId) where.categoryId = categoryId
  if (from || to) {
    where.date = {}
    if (from) where.date.gte = new Date(`${from}T00:00:00.000Z`)
    if (to) where.date.lte = new Date(`${to}T23:59:59.999Z`)
  }
  if (search) where.description = { contains: search, mode: 'insensitive' }

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
  })
  res.json({ transactions: transactions.map(serialize) })
}))

/**
 * @openapi
 * /api/transactions/summary:
 *   get:
 *     summary: Resumen mensual
 *     description: Devuelve ingresos, gastos, balance y totales por categoría de un mes.
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         schema: { type: string, example: '2026-12' }
 *         description: Mes en formato YYYY-MM. Por defecto, el mes actual.
 *     responses:
 *       200:
 *         description: Resumen del mes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MonthSummary'
 *       400:
 *         description: Mes inválido
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/summary', asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const month = String(req.query.month || new Date().toISOString().slice(0, 7))
  const [yearStr, monthStr] = month.split('-')
  const year = Number(yearStr)
  const m = Number(monthStr)
  if (!year || !m || m < 1 || m > 12) throw new AppError(400, 'Mes inválido (usa YYYY-MM)')
  const start = new Date(Date.UTC(year, m - 1, 1))
  const end = new Date(Date.UTC(year, m, 0, 23, 59, 59, 999))

  const transactions = await prisma.transaction.findMany({
    where: { userId: req.user.id, date: { gte: start, lte: end } },
    include: { category: true },
  })
  let income = 0
  let expenses = 0
  const byCategory = {}
  for (const tx of transactions) {
    const amount = Number(tx.amount)
    if (tx.type === 'INCOME') income += amount
    else {
      expenses += amount
      const key = tx.categoryId
      if (!byCategory[key]) byCategory[key] = { categoryId: key, name: tx.category?.name || 'Sin categoría', color: tx.category?.color || null, total: 0 }
      byCategory[key].total += amount
    }
  }
  res.json({
    month,
    income,
    expenses,
    balance: income - expenses,
    byCategory: Object.values(byCategory).sort((a, b) => b.total - a.total),
  })
}))

router.post('/', validate(createSchema), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  await ensureCategory(prisma, req.user.id, req.body.categoryId)
  const tx = await prisma.transaction.create({
    data: {
      amount: req.body.amount,
      description: req.body.description ?? null,
      date: req.body.date,
      type: req.body.type,
      categoryId: req.body.categoryId,
      userId: req.user.id,
    },
    include: { category: true },
  })
  res.status(201).json({ transaction: serialize(tx) })
}))

/**
 * @openapi
 * /api/transactions/{id}:
 *   put:
 *     summary: Actualizar una transacción
 *     tags: [Transactions]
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
 *             $ref: '#/components/schemas/TransactionRequest'
 *     responses:
 *       200:
 *         description: Transacción actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 transaction:
 *                   $ref: '#/components/schemas/Transaction'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     summary: Eliminar una transacción
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Transacción eliminada
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put('/:id', validate(idParam, 'params'), validate(updateSchema), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const existing = await prisma.transaction.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!existing) throw new AppError(404, 'Transacción no encontrada')
  if (req.body.categoryId) await ensureCategory(prisma, req.user.id, req.body.categoryId)
  const tx = await prisma.transaction.update({
    where: { id: existing.id },
    data: {
      ...(req.body.amount !== undefined ? { amount: req.body.amount } : {}),
      ...(req.body.description !== undefined ? { description: req.body.description } : {}),
      ...(req.body.date !== undefined ? { date: req.body.date } : {}),
      ...(req.body.type !== undefined ? { type: req.body.type } : {}),
      ...(req.body.categoryId !== undefined ? { categoryId: req.body.categoryId } : {}),
    },
    include: { category: true },
  })
  res.json({ transaction: serialize(tx) })
}))

router.delete('/:id', validate(idParam, 'params'), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const existing = await prisma.transaction.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!existing) throw new AppError(404, 'Transacción no encontrada')
  await prisma.transaction.delete({ where: { id: existing.id } })
  res.status(204).send()
}))

export default router
