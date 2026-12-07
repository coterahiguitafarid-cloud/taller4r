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

router.get('/', validate(listSchema, 'query'), asyncHandler(async (req, res) => {
  const prisma = req.app.locals.prisma
  const { from, to, type, categoryId, search } = req.query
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
