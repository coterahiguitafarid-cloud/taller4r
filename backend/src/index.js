import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import swaggerUi from 'swagger-ui-express'
import { connectDB } from './config/db.js'
import { swaggerSpec } from './config/swagger.js'
import { errorHandler, notFound } from './middleware/error.js'
import systemRoutes from './modules/system.routes.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'Finanzas Personales API', docs: '/api/docs', health: '/api/health' })
})

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))
app.use('/api', systemRoutes)

app.use(notFound)
app.use(errorHandler)

await connectDB()

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`)
  console.log(`[docs] http://localhost:${PORT}/api/docs`)
})
