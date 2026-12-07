// Fuente única de los datos de demostración del frontend.
// Al preparar el seed de PostgreSQL, estos registros se pueden mapear a User,
// Category, Transaction y Budget del esquema Prisma.
export const DEMO_CREDENTIALS = {
  email: 'demo@finanzas.app',
  password: 'Finanzas2026!',
}

const demoSeed = {
  user: {
    name: 'Usuario de prueba',
    email: DEMO_CREDENTIALS.email,
    currency: 'COP',
    baseBudget: 2500000,
  },
  categories: [
    { id: 'home', name: 'Vivienda', type: 'expense', color: '#111111' },
    { id: 'food', name: 'Alimentación', type: 'expense', color: '#454549' },
    { id: 'transport', name: 'Transporte', type: 'expense', color: '#77777c' },
    { id: 'leisure', name: 'Ocio', type: 'expense', color: '#a7a7ac' },
    { id: 'salary', name: 'Salario', type: 'income', color: '#111111' },
    { id: 'other', name: 'Otros', type: 'expense', color: '#d0d0d4' },
  ],
  budgets: [
    { categoryId: 'home', month: 12, year: 2026, limit: 900000 },
    { categoryId: 'food', month: 12, year: 2026, limit: 600000 },
    { categoryId: 'transport', month: 12, year: 2026, limit: 400000 },
    { categoryId: 'leisure', month: 12, year: 2026, limit: 300000 },
    { categoryId: 'other', month: 12, year: 2026, limit: 300000 },
  ],
  transactions: [
    { id: 't1', description: 'Pago de nómina', amount: 4200000, type: 'income', categoryId: 'salary', date: '2026-12-04' },
    { id: 't2', description: 'Mercado semanal', amount: 185000, type: 'expense', categoryId: 'food', date: '2026-12-03' },
    { id: 't3', description: 'Abono arriendo', amount: 850000, type: 'expense', categoryId: 'home', date: '2026-12-02' },
    { id: 't4', description: 'Servicio de internet', amount: 99000, type: 'expense', categoryId: 'other', date: '2026-12-01' },
    { id: 't5', description: 'Transporte', amount: 76000, type: 'expense', categoryId: 'transport', date: '2026-11-30' },
  ],
}

export default demoSeed
