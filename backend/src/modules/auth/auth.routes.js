import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { rateLimit } from '../../utils/rateLimit.js'
import {
  getAuthenticatedUser,
  loginUser,
  logoutAllSessions,
  logoutUser,
  refreshSession,
  registerUser,
} from './auth.controller.js'
import { loginSchema, refreshSchema, registerSchema } from './auth.validators.js'

const router = Router()

const registerLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 })
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 })
const refreshLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 60 })

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Registrar un usuario
 *     description: Crea la cuenta, hashea la contraseña con bcrypt y devuelve tokens JWT de acceso y refresco.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             name: Ana Pérez
 *             email: ana@example.com
 *             password: Secreta123
 *             currency: MXN
 *             baseBudget: 12000
 *     responses:
 *       201:
 *         description: Usuario registrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       409:
 *         description: El correo ya está registrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post('/register', registerLimiter, validate(registerSchema), asyncHandler(registerUser))

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     description: Valida las credenciales y crea una sesión persistida en la base de datos.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             email: ana@example.com
 *             password: Secreta123
 *     responses:
 *       200:
 *         description: Inicio de sesión correcto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Correo o contraseña incorrectos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         description: Demasiados intentos
 */
router.post('/login', loginLimiter, validate(loginSchema), asyncHandler(loginUser))

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Renovar el access token
 *     description: Valida el refresh token persistido, lo revoca y devuelve un nuevo par de tokens (rotación).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshRequest'
 *     responses:
 *       200:
 *         description: Tokens renovados
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Sesión inválida, revocada o expirada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post('/refresh', refreshLimiter, validate(refreshSchema), asyncHandler(refreshSession))

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Cerrar la sesión actual
 *     description: Revoca el refresh token enviado. Es idempotente.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshRequest'
 *     responses:
 *       204:
 *         description: Sesión revocada
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post('/logout', validate(refreshSchema), asyncHandler(logoutUser))

/**
 * @openapi
 * /api/auth/logout-all:
 *   post:
 *     summary: Cerrar todas las sesiones
 *     description: Revoca todas las sesiones activas del usuario autenticado.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Sesiones revocadas
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/logout-all', requireAuth, asyncHandler(logoutAllSessions))

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Usuario autenticado
 *     description: Devuelve el perfil asociado al access token.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/me', requireAuth, asyncHandler(getAuthenticatedUser))

export default router
