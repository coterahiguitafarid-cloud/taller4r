import { createApp } from '../../src/app.js'
import { createFakePrisma } from './fakePrisma.js'

export async function createTestContext() {
  const prisma = createFakePrisma()
  const app = await createApp({ prisma })

  return {
    app,
    prisma,
    users: prisma._dump.users,
    sessions: prisma._dump.sessions,
  }
}
