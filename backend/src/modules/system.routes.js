import { Router } from 'express'

const router = Router()

/**
 * @openapi
 * /api/health:
 *   get:
 *     summary: Health check
 *     tags: [System]
 *     responses:
 *       200:
 *         description: API is running
 */
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'finanzas-api', timestamp: new Date().toISOString() })
})

export default router
