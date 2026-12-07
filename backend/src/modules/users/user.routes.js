import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { getMe, updateMe } from './user.controller.js'
import { updateProfileSchema } from './user.validators.js'

const router = Router()

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Obtener el perfil del usuario autenticado
 *     description: Devuelve nombre, correo, moneda y presupuesto base del usuario.
 *     tags: [Users]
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
 *   patch:
 *     summary: Actualizar el perfil del usuario autenticado
 *     description: Permite cambiar nombre, moneda y presupuesto base. Todos los campos son opcionales.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileRequest'
 *           example:
 *             name: Ana María
 *             currency: MXN
 *             baseBudget: 15000.5
 *     responses:
 *       200:
 *         description: Perfil actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/me', requireAuth, asyncHandler(getMe))
router.patch('/me', requireAuth, validate(updateProfileSchema), asyncHandler(updateMe))

export default router
