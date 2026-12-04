import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const FinanceContext = createContext(null)
const STORAGE_KEY = 'finanzas-personales-v1'

const initialState = {
  profile: { name: 'Alex Rivera', email: 'alex@example.com', currency: 'COP', monthlyBudget: 2500000 },
  user: null,
  categories: [
    { id: 'home', name: 'Vivienda', type: 'expense', budget: 900000 },
    { id: 'food', name: 'Alimentación', type: 'expense', budget: 600000 },
    { id: 'transport', name: 'Transporte', type: 'expense', budget: 400000 },
    { id: 'leisure', name: 'Ocio', type: 'expense', budget: 300000 },
    { id: 'salary', name: 'Salario', type: 'income', budget: 0 },
    { id: 'other', name: 'Otros', type: 'expense', budget: 300000 },
  ],
  transactions: [
    { id: 't1', description: 'Pago de nómina', amount: 4200000, type: 'income', categoryId: 'salary', date: '2026-12-04' },
    { id: 't2', description: 'Mercado semanal', amount: 185000, type: 'expense', categoryId: 'food', date: '2026-12-03' },
    { id: 't3', description: 'Abono arriendo', amount: 850000, type: 'expense', categoryId: 'home', date: '2026-12-02' },
    { id: 't4', description: 'Servicio de internet', amount: 99000, type: 'expense', categoryId: 'other', date: '2026-12-01' },
    { id: 't5', description: 'Transporte', amount: 76000, type: 'expense', categoryId: 'transport', date: '2026-11-30' },
  ],
}

function readState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? { ...initialState, ...JSON.parse(saved) } : initialState
  } catch {
    return initialState
  }
}

const createId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`

export function FinanceProvider({ children }) {
  const [state, setState] = useState(readState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo(() => ({
    ...state,
    signIn: (user) => setState((current) => ({ ...current, user })),
    signOut: () => setState((current) => ({ ...current, user: null })),
    updateProfile: (profile) => setState((current) => ({ ...current, profile: { ...current.profile, ...profile } })),
    saveTransaction: (transaction) => setState((current) => {
      const existing = current.transactions.some((item) => item.id === transaction.id)
      return {
        ...current,
        transactions: existing
          ? current.transactions.map((item) => item.id === transaction.id ? transaction : item)
          : [{ ...transaction, id: createId() }, ...current.transactions],
      }
    }),
    deleteTransaction: (id) => setState((current) => ({ ...current, transactions: current.transactions.filter((item) => item.id !== id) })),
    saveCategory: (category) => setState((current) => {
      const existing = current.categories.some((item) => item.id === category.id)
      return {
        ...current,
        categories: existing
          ? current.categories.map((item) => item.id === category.id ? category : item)
          : [{ ...category, id: createId() }, ...current.categories],
      }
    }),
    deleteCategory: (id) => setState((current) => ({
      ...current,
      categories: current.categories.filter((item) => item.id !== id),
      transactions: current.transactions.map((item) => item.categoryId === id ? { ...item, categoryId: '' } : item),
    })),
  }), [state])

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const context = useContext(FinanceContext)
  if (!context) throw new Error('useFinance debe usarse dentro de FinanceProvider')
  return context
}

export function formatMoney(amount, currency = 'COP') {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}
