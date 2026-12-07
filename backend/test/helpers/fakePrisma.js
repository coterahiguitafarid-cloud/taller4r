/**
 * Doble en memoria de las operaciones de Prisma que usa auth/users.
 * Permite probar los endpoints sin PostgreSQL.
 */
export function createFakePrisma() {
  const users = []
  const sessions = []
  let sequence = 0

  const nextId = (prefix) => `${prefix}_${++sequence}`

  function matches(record, where) {
    return Object.entries(where).every(([key, value]) => record[key] === value)
  }

  function notFoundError() {
    const error = new Error('Registro no encontrado')
    error.code = 'P2025'
    return error
  }

  const user = {
    async findUnique({ where }) {
      const found = users.find((record) => matches(record, where))
      return found ? { ...found } : null
    },

    async create({ data }) {
      if (users.some((record) => record.email === data.email)) {
        const error = new Error('Correo duplicado')
        error.code = 'P2002'
        throw error
      }

      const now = new Date()
      const record = {
        id: nextId('usr'),
        currency: 'USD',
        baseBudget: null,
        createdAt: now,
        updatedAt: now,
        ...data,
      }
      users.push(record)
      return { ...record }
    },

    async update({ where, data }) {
      const record = users.find((item) => matches(item, where))

      if (!record) {
        throw notFoundError()
      }

      Object.assign(record, data, { updatedAt: new Date() })
      return { ...record }
    },
  }

  const session = {
    async create({ data }) {
      const now = new Date()
      const record = {
        id: nextId('ses'),
        revokedAt: null,
        createdAt: now,
        updatedAt: now,
        ...data,
      }
      sessions.push(record)
      return { ...record }
    },

    async findUnique({ where, include }) {
      const record = sessions.find((item) => matches(item, where))

      if (!record) {
        return null
      }

      const result = { ...record }

      if (include?.user) {
        const owner = users.find((item) => item.id === record.userId)
        result.user = owner ? { ...owner } : null
      }

      return result
    },

    async update({ where, data }) {
      const record = sessions.find((item) => matches(item, where))

      if (!record) {
        throw notFoundError()
      }

      Object.assign(record, data, { updatedAt: new Date() })
      return { ...record }
    },

    async updateMany({ where, data }) {
      const records = sessions.filter((item) => matches(item, where))
      records.forEach((record) => Object.assign(record, data, { updatedAt: new Date() }))
      return { count: records.length }
    },
  }

  return {
    user,
    session,
    _dump: { users, sessions },
  }
}
