import { Router } from 'express'
import { prisma } from '../../config/db.js'
import { requireAuth } from '../../middleware/auth.js'
import { httpError } from '../../utils/http-error.js'
import { requireOwnedCategory } from '../../utils/ownership.js'
import {
  integerValue,
  moneyValue,
  objectBody,
  queryString,
  stringValue,
} from '../../utils/validation.js'

const router = Router()

router.use(requireAuth)

function budgetData(body, { partial = false } = {}) {
  const data = {}
  if (!partial || 'month' in body) data.month = integerValue(body.month, 'month', 1, 12)
  if (!partial || 'year' in body) data.year = integerValue(body.year, 'year', 2000, 9999)
  if (!partial || 'limit' in body) data.limit = moneyValue(body.limit, 'limit')
  if (!partial || 'categoryId' in body) {
    data.categoryId = stringValue(body.categoryId, 'categoryId', { max: 100 })
  }

  if (partial && Object.keys(data).length === 0) {
    throw httpError(400, 'Provide at least one budget field to update')
  }

  return data
}

/**
 * @openapi
 * /api/budgets:
 *   get:
 *     summary: List budgets, optionally filtered by month and year
 *     tags: [Budgets]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: month
 *         schema: { type: integer, minimum: 1, maximum: 12 }
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Budgets returned }
 */
router.get('/', async (req, res) => {
  const monthRaw = queryString(req.query, 'month', 2)
  const yearRaw = queryString(req.query, 'year', 4)
  const where = { userId: req.user.id }

  if (monthRaw !== undefined) where.month = integerValue(monthRaw, 'month', 1, 12)
  if (yearRaw !== undefined) where.year = integerValue(yearRaw, 'year', 2000, 9999)

  const budgets = await prisma.budget.findMany({
    where,
    include: { category: true },
    orderBy: [{ year: 'desc' }, { month: 'desc' }, { category: { name: 'asc' } }],
  })
  res.json(budgets)
})

/**
 * @openapi
 * /api/budgets:
 *   post:
 *     summary: Create a monthly category budget
 *     tags: [Budgets]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [month, year, limit, categoryId]
 *             properties:
 *               month: { type: integer, minimum: 1, maximum: 12 }
 *               year: { type: integer, minimum: 2000 }
 *               limit: { type: number, exclusiveMinimum: 0 }
 *               categoryId: { type: string }
 *     responses:
 *       201: { description: Budget created }
 *       409: { description: A budget already exists for this category and month }
 */
router.post('/', async (req, res) => {
  const body = objectBody(req.body)
  const data = budgetData(body)
  await requireOwnedCategory(data.categoryId, req.user.id)

  const budget = await prisma.budget.create({
    data: { ...data, userId: req.user.id },
    include: { category: true },
  })
  res.status(201).json(budget)
})

/**
 * @openapi
 * /api/budgets/{id}:
 *   get:
 *     summary: Get one monthly category budget
 *     tags: [Budgets]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Budget returned }
 *       404: { description: Budget not found }
 */
router.get('/:id', async (req, res) => {
  const budget = await prisma.budget.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: { category: true },
  })
  if (!budget) throw httpError(404, 'Budget not found')
  res.json(budget)
})

/**
 * @openapi
 * /api/budgets/{id}:
 *   patch:
 *     summary: Update a monthly category budget
 *     tags: [Budgets]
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
 *       200: { description: Budget updated }
 *       404: { description: Budget not found }
 */
router.patch('/:id', async (req, res) => {
  const body = objectBody(req.body)
  const data = budgetData(body, { partial: true })
  const existing = await prisma.budget.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!existing) throw httpError(404, 'Budget not found')
  if (data.categoryId) await requireOwnedCategory(data.categoryId, req.user.id)

  const budget = await prisma.budget.update({
    where: { id: existing.id },
    data,
    include: { category: true },
  })
  res.json(budget)
})

/**
 * @openapi
 * /api/budgets/{id}:
 *   delete:
 *     summary: Delete a monthly category budget
 *     tags: [Budgets]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Budget deleted }
 *       404: { description: Budget not found }
 */
router.delete('/:id', async (req, res) => {
  const existing = await prisma.budget.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!existing) throw httpError(404, 'Budget not found')

  await prisma.budget.delete({ where: { id: existing.id } })
  res.status(204).end()
})

export default router
