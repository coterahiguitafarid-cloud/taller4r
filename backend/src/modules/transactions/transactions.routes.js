import { Router } from 'express'
import { prisma } from '../../config/db.js'
import { requireAuth } from '../../middleware/auth.js'
import { httpError } from '../../utils/http-error.js'
import { requireOwnedCategory } from '../../utils/ownership.js'
import {
  dateValue,
  enumValue,
  moneyValue,
  objectBody,
  optionalText,
  queryString,
  stringValue,
} from '../../utils/validation.js'

const router = Router()

router.use(requireAuth)

function transactionData(body, { partial = false } = {}) {
  const data = {}

  if (!partial || 'amount' in body) data.amount = moneyValue(body.amount)
  if (!partial || 'date' in body) data.date = dateValue(body.date)
  if (!partial || 'type' in body) {
    data.type = enumValue(body.type, 'type', ['INCOME', 'EXPENSE'])
  }
  if (!partial || 'categoryId' in body) {
    data.categoryId = stringValue(body.categoryId, 'categoryId', { max: 100 })
  }
  if ('description' in body) data.description = optionalText(body, 'description', 500)

  if (partial && Object.keys(data).length === 0) {
    throw httpError(400, 'Provide at least one transaction field to update')
  }

  return data
}

function filterDate(value, field, endOfDay = false) {
  const date = dateValue(value, field)
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999)
  }
  return date
}

/**
 * @openapi
 * /api/transactions:
 *   get:
 *     summary: List transactions with optional filters
 *     tags: [Transactions]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: dateFrom
 *         description: Inclusive start date (ISO date or datetime)
 *         schema: { type: string, format: date-time }
 *       - in: query
 *         name: dateTo
 *         description: Inclusive end date (ISO date or datetime)
 *         schema: { type: string, format: date-time }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [INCOME, EXPENSE] }
 *       - in: query
 *         name: categoryId
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200: { description: Filtered transactions returned }
 */
router.get('/', async (req, res) => {
  const dateFromRaw = queryString(req.query, 'dateFrom')
  const dateToRaw = queryString(req.query, 'dateTo')
  const type = req.query.type === undefined
    ? undefined
    : enumValue(req.query.type, 'type', ['INCOME', 'EXPENSE'])
  const categoryId = queryString(req.query, 'categoryId', 100)
  const search = queryString(req.query, 'search', 100)
  const date = {}

  if (dateFromRaw) date.gte = filterDate(dateFromRaw, 'dateFrom')
  if (dateToRaw) date.lte = filterDate(dateToRaw, 'dateTo', true)
  if (date.gte && date.lte && date.gte > date.lte) {
    throw httpError(400, 'dateFrom must be earlier than or equal to dateTo')
  }

  const where = { userId: req.user.id }
  if (type) where.type = type
  if (categoryId) where.categoryId = categoryId
  if (Object.keys(date).length > 0) where.date = date
  if (search) {
    where.OR = [
      { description: { contains: search, mode: 'insensitive' } },
      { category: { is: { name: { contains: search, mode: 'insensitive' } } } },
    ]
  }

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
  })
  res.json(transactions)
})

/**
 * @openapi
 * /api/transactions:
 *   post:
 *     summary: Create a transaction
 *     tags: [Transactions]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, date, type, categoryId]
 *             properties:
 *               amount: { type: number, exclusiveMinimum: 0 }
 *               date: { type: string, format: date-time }
 *               type: { type: string, enum: [INCOME, EXPENSE] }
 *               categoryId: { type: string }
 *               description: { type: string, nullable: true }
 *     responses:
 *       201: { description: Transaction created }
 */
router.post('/', async (req, res) => {
  const body = objectBody(req.body)
  const data = transactionData(body)
  await requireOwnedCategory(data.categoryId, req.user.id)

  const transaction = await prisma.transaction.create({
    data: { ...data, userId: req.user.id },
    include: { category: true },
  })
  res.status(201).json(transaction)
})

/**
 * @openapi
 * /api/transactions/{id}:
 *   get:
 *     summary: Get one transaction
 *     tags: [Transactions]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Transaction returned }
 *       404: { description: Transaction not found }
 */
router.get('/:id', async (req, res) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: { category: true },
  })
  if (!transaction) throw httpError(404, 'Transaction not found')
  res.json(transaction)
})

/**
 * @openapi
 * /api/transactions/{id}:
 *   patch:
 *     summary: Update a transaction
 *     tags: [Transactions]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       200: { description: Transaction updated }
 *       404: { description: Transaction not found }
 */
router.patch('/:id', async (req, res) => {
  const body = objectBody(req.body)
  const data = transactionData(body, { partial: true })
  const existing = await prisma.transaction.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!existing) throw httpError(404, 'Transaction not found')
  if (data.categoryId) await requireOwnedCategory(data.categoryId, req.user.id)

  const transaction = await prisma.transaction.update({
    where: { id: existing.id },
    data,
    include: { category: true },
  })
  res.json(transaction)
})

/**
 * @openapi
 * /api/transactions/{id}:
 *   delete:
 *     summary: Delete a transaction
 *     tags: [Transactions]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Transaction deleted }
 *       404: { description: Transaction not found }
 */
router.delete('/:id', async (req, res) => {
  const existing = await prisma.transaction.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!existing) throw httpError(404, 'Transaction not found')

  await prisma.transaction.delete({ where: { id: existing.id } })
  res.status(204).end()
})

export default router
