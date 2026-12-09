import 'dotenv/config'
import { createApp } from './app.js'
import { connectDB, prisma } from './config/db.js'

const PORT = process.env.PORT || 4000

function checkEnvironment() {
  if (process.env.JWT_SECRET) {
    return
  }

  const message = 'JWT_SECRET no está configurado. Los endpoints de autenticación fallarán.'

  if (process.env.NODE_ENV === 'production') {
    console.error(`[auth] ${message}`)
    process.exit(1)
  }

  console.warn(`[auth] ${message}`)
}

checkEnvironment()
await connectDB()

const app = await createApp({ prisma })

const server = app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`)
  console.log(`[docs] http://localhost:${PORT}/api/docs`)
})

async function shutdown(signal) {
  console.log(`[server] ${signal} received, shutting down`)
  server.close(async () => {
    await prisma.$disconnect().catch(() => {})
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
