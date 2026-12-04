import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '../../config/auth.js'
import { prisma } from '../../config/db.js'
import { httpError } from '../../utils/http-error.js'
import { objectBody, stringValue } from '../../utils/validation.js'

const router = Router()

function emailValue(value) {
  const email = stringValue(value, 'email', { max: 254 }).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw httpError(400, 'email must be a valid email address')
  }
  return email
}

function passwordValue(value, { min = 8 } = {}) {
  if (typeof value !== 'string' || value.length < min || value.length > 128) {
    throw httpError(400, `password must be between ${min} and 128 characters`)
  }
  return value
}

function tokenFor(userId) {
  return jwt.sign({}, getJwtSecret(), { subject: userId, expiresIn: '1d' })
}

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    currency: user.currency,
  }
}

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: Ana }
 *               email: { type: string, format: email, example: ana@example.com }
 *               password: { type: string, format: password, minLength: 8 }
 *     responses:
 *       201: { description: User created and JWT returned }
 *       409: { description: Email already registered }
 */
router.post('/register', async (req, res) => {
  const body = objectBody(req.body)
  const name = stringValue(body.name, 'name', { max: 100 })
  const email = emailValue(body.email)
  const password = passwordValue(body.password)
  const hashedPassword = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
  })

  res.status(201).json({ user: publicUser(user), token: tokenFor(user.id) })
})

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Log in and receive a JWT
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, format: password }
 *     responses:
 *       200: { description: User and JWT returned }
 *       401: { description: Invalid email or password }
 */
router.post('/login', async (req, res) => {
  const body = objectBody(req.body)
  const email = emailValue(body.email)
  const password = passwordValue(body.password, { min: 1 })
  const user = await prisma.user.findUnique({ where: { email } })

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, 'Invalid email or password')
  }

  res.json({ user: publicUser(user), token: tokenFor(user.id) })
})

export default router
