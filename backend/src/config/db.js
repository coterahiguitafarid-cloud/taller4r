import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export async function connectDB() {
  try {
    await prisma.$connect()
    console.log('[db] connected')
  } catch (error) {
    console.error('[db] connection failed:', error.message)
    console.error('[db] server will continue running; configure DATABASE_URL for full functionality')
  }
}
