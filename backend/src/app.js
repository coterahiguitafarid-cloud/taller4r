import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from './config/swagger.js'
import { errorHandler, notFound } from './middleware/error.js'
import authRoutes from './modules/auth/auth.routes.js'
import systemRoutes from './modules/system.routes.js'
import userRoutes from './modules/users/user.routes.js'
import categoriesRoutes from './modules/categories/categories.routes.js'
import transactionsRoutes from './modules/transactions/transactions.routes.js'
import budgetsRoutes from './modules/budgets/budgets.routes.js'

const SWAGGER_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
].join('; ')

function corsOrigin() {
  const configured = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  return configured.length === 1 ? configured[0] : configured
}

/**
 * Crea la app de Express sin levantar el servidor.
 * Recibe Prisma por inyección para poder probar los endpoints con un doble en memoria.
 */
export async function createApp(options = {}) {
  const prisma = options.prisma || (await import('./config/db.js')).prisma

  const app = express()
  app.locals.prisma = prisma

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({ origin: corsOrigin() }))
  app.use(express.json({ limit: '100kb' }))

  app.get('/', (req, res) => {
    res.json({
      message: 'Finanzas Personales API',
      docs: '/api/docs',
      health: '/api/health',
    })
  })

  app.get('/api/docs.json', (req, res) => {
    res.json(swaggerSpec)
  })

  app.use(
    '/api/docs',
    (req, res, next) => {
      // Swagger UI usa scripts y estilos inline propios.
      res.setHeader('Content-Security-Policy', SWAGGER_CSP)
      next()
    },
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec),
  )

  app.use('/api', systemRoutes)
  app.use('/api/auth', authRoutes)
  app.use('/api/users', userRoutes)
  app.use('/api/categories', categoriesRoutes)
  app.use('/api/transactions', transactionsRoutes)
  app.use('/api/budgets', budgetsRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
