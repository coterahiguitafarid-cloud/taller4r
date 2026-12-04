import { Router } from 'express'
import { prisma } from '../../config/db.js'
import { requireAuth } from '../../middleware/auth.js'
import { httpError } from '../../utils/http-error.js'
import { objectBody, optionalText, stringValue } from '../../utils/validation.js'

const router = Router()

router.use(requireAuth)

/**
 * @openapi
 * /api/categories:
 *   get:
 *     summary: List the authenticated user's categories
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Categories returned }
 */
router.get('/', async (req, res) => {
  const categories = await prisma.category.findMany({
    where: { userId: req.user.id },
    orderBy: { name: 'asc' },
  })
  res.json(categories)
})

/**
 * @openapi
 * /api/categories:
 *   post:
 *     summary: Create a category
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, example: Groceries }
 *               color: { type: string, nullable: true, example: '#43A047' }
 *     responses:
 *       201: { description: Category created }
 *       409: { description: Category name already exists for this user }
 */
router.post('/', async (req, res) => {
  const body = objectBody(req.body)
  const name = stringValue(body.name, 'name', { max: 60 })
  const color = optionalText(body, 'color', 32)
  const category = await prisma.category.create({
    data: {
      name,
      ...(color !== undefined && { color }),
      userId: req.user.id,
    },
  })

  res.status(201).json(category)
})

/**
 * @openapi
 * /api/categories/{id}:
 *   get:
 *     summary: Get one category
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Category returned }
 *       404: { description: Category not found }
 */
router.get('/:id', async (req, res) => {
  const category = await prisma.category.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!category) throw httpError(404, 'Category not found')
  res.json(category)
})

/**
 * @openapi
 * /api/categories/{id}:
 *   patch:
 *     summary: Update a category
 *     tags: [Categories]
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
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               color: { type: string, nullable: true }
 *     responses:
 *       200: { description: Category updated }
 *       404: { description: Category not found }
 */
router.patch('/:id', async (req, res) => {
  const body = objectBody(req.body)
  const data = {}

  if ('name' in body) data.name = stringValue(body.name, 'name', { max: 60 })
  if ('color' in body) data.color = optionalText(body, 'color', 32)
  if (Object.keys(data).length === 0) {
    throw httpError(400, 'Provide at least one category field to update')
  }

  const existing = await prisma.category.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!existing) throw httpError(404, 'Category not found')

  const category = await prisma.category.update({
    where: { id: existing.id },
    data,
  })
  res.json(category)
})

/**
 * @openapi
 * /api/categories/{id}:
 *   delete:
 *     summary: Delete a category
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Category deleted }
 *       404: { description: Category not found }
 *       409: { description: Category is used by existing transactions }
 */
router.delete('/:id', async (req, res) => {
  const existing = await prisma.category.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!existing) throw httpError(404, 'Category not found')

  await prisma.category.delete({ where: { id: existing.id } })
  res.status(204).end()
})

export default router
