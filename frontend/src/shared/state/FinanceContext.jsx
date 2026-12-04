import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import demoSeed from '../data/demoSeed.js'

const FinanceContext = createContext(null)
const STORAGE_KEY = 'finanzas-personales-v1'

const initialState = {
  profile: {
    name: demoSeed.user.name,
    email: demoSeed.user.email,
    currency: demoSeed.user.currency,
    monthlyBudget: demoSeed.user.baseBudget,
  },
  user: null,
  categories: demoSeed.categories.map((category) => ({
    ...category,
    budget: demoSeed.budgets.find((budget) => budget.categoryId === category.id)?.limit ?? 0,
  })),
  transactions: demoSeed.transactions,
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
