import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, clearSession, getApiError, getStoredSession, renewStoredSession, setSession } from '../services/api.js'

const FinanceContext = createContext(null)

const emptyProfile = { name: '', email: '', currency: 'COP', monthlyBudget: 0 }
const emptySummary = { income: 0, expenses: 0, balance: 0, byCategory: [] }

const currentMonth = () => new Date().toISOString().slice(0, 7)

function profileFromUser(user) {
  return {
    name: user?.name || '',
    email: user?.email || '',
    currency: user?.currency || 'COP',
    monthlyBudget: Number(user?.baseBudget || 0),
  }
}

function normalizeCategory(category) {
  return {
    id: category.id,
    name: category.name,
    type: String(category.type || 'EXPENSE').toLowerCase(),
    color: category.color || '#111111',
    budget: 0,
  }
}

function normalizeTransaction(transaction) {
  const date = transaction.date ? new Date(transaction.date) : null
  return {
    id: transaction.id,
    description: transaction.description || 'Sin descripción',
    amount: Number(transaction.amount),
    type: String(transaction.type).toLowerCase(),
    categoryId: transaction.categoryId,
    date: date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : '',
  }
}

function toParams(filters = {}) {
  return Object.fromEntries(
    Object.entries(filters)
      .filter(([, value]) => value !== '' && value !== undefined && value !== null && value !== 'all')
      .map(([key, value]) => [key, typeof value === 'string' && ['INCOME', 'EXPENSE'].includes(value.toUpperCase()) && key === 'type' ? value.toUpperCase() : value]),
  )
}

export function FinanceProvider({ children }) {
  const stored = getStoredSession()
  const [user, setUser] = useState(stored.user)
  const [profile, setProfile] = useState(() => profileFromUser(stored.user))
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [summary, setSummary] = useState(emptySummary)
  const [summaryMonth, setSummaryMonth] = useState(currentMonth())
  const [initializing, setInitializing] = useState(Boolean(stored.accessToken || stored.refreshToken))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const applyUser = useCallback((nextUser) => {
    const session = getStoredSession()
    setSession({ accessToken: session.accessToken, refreshToken: session.refreshToken, user: nextUser })
    setUser(nextUser)
    setProfile(profileFromUser(nextUser))
  }, [])

  const loadCategories = useCallback(async () => {
    const { data } = await api.get('/categories')
    setCategories((data.categories || []).map(normalizeCategory))
    return data.categories || []
  }, [])

  const loadTransactions = useCallback(async (filters = {}) => {
    const { data } = await api.get('/transactions', { params: toParams(filters) })
    setTransactions((data.transactions || []).map(normalizeTransaction))
    return data.transactions || []
  }, [])

  const loadBudgets = useCallback(async (month = currentMonth()) => {
    const [year, monthNumber] = month.split('-').map(Number)
    const { data } = await api.get('/budgets', { params: { year, month: monthNumber } })
    setBudgets(data.budgets || [])
    return data.budgets || []
  }, [])

  const loadSummary = useCallback(async (month = currentMonth()) => {
    const { data } = await api.get('/transactions/summary', { params: { month } })
    const next = {
      income: Number(data.income || 0),
      expenses: Number(data.expenses || 0),
      balance: Number(data.balance || 0),
      byCategory: data.byCategory || [],
    }
    setSummary(next)
    return next
  }, [])

  const loadAll = useCallback(async () => {
    await Promise.all([
      loadCategories(),
      loadTransactions({}),
      loadBudgets(summaryMonth),
      loadSummary(summaryMonth),
    ])
  }, [loadCategories, loadTransactions, loadBudgets, loadSummary, summaryMonth])

  useEffect(() => {
    let active = true
    const onLogout = () => {
      setUser(null)
      setProfile(emptyProfile)
      setCategories([])
      setTransactions([])
      setBudgets([])
      setSummary(emptySummary)
    }
    window.addEventListener('auth:logout', onLogout)

    const session = getStoredSession()
    if (!session.accessToken && !session.refreshToken) {
      setInitializing(false)
      return () => window.removeEventListener('auth:logout', onLogout)
    }

    ;(async () => {
      try {
        if (!session.accessToken && session.refreshToken) await renewStoredSession()
        const { data } = await api.get('/users/me')
        if (!active) return
        applyUser(data.user)
        await Promise.all([
          loadCategories(),
          loadTransactions({}),
          loadBudgets(summaryMonth),
          loadSummary(summaryMonth),
        ])
      } catch (loadError) {
        if (!active) return
        // Un fallo de red o un 5xx no invalida por sí mismo una sesión.
        // Solo descartamos credenciales cuando el servidor rechaza el acceso.
        if (loadError.response?.status === 401) {
          clearSession()
          onLogout()
        }
        setError(getApiError(loadError, 'No se pudo restaurar la sesión'))
      } finally {
        if (active) setInitializing(false)
      }
    })()

    return () => {
      active = false
      window.removeEventListener('auth:logout', onLogout)
    }
    // La sesión se restaura una sola vez al montar la aplicación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const signIn = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    setSession(data)
    applyUser(data.user)
    await loadAll()
    return data.user
  }, [applyUser, loadAll])

  const signUp = useCallback(async ({ name, email, password, currency = 'COP', baseBudget = 0 }) => {
    const { data } = await api.post('/auth/register', { name, email, password, currency, baseBudget })
    setSession(data)
    applyUser(data.user)
    await loadAll()
    return data.user
  }, [applyUser, loadAll])

  const signOut = useCallback(async () => {
    const { refreshToken } = getStoredSession()
    try {
      if (refreshToken) await api.post('/auth/logout', { refreshToken })
    } catch {
      // El cierre local se aplica aunque la revocación remota falle.
    }
    clearSession()
    setUser(null)
    setProfile(emptyProfile)
    setCategories([])
    setTransactions([])
    setBudgets([])
    setSummary(emptySummary)
  }, [])

  const updateProfile = useCallback(async (values) => {
    const { data } = await api.patch('/users/me', {
      name: values.name,
      currency: values.currency,
      baseBudget: Number(values.monthlyBudget ?? values.baseBudget ?? 0),
    })
    applyUser(data.user)
    return data.user
  }, [applyUser])

  const refreshData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      await loadAll()
    } catch (loadError) {
      setError(getApiError(loadError))
    } finally {
      setLoading(false)
    }
  }, [loadAll])

  const filterTransactions = useCallback(async (filters = {}) => {
    setLoading(true)
    setError('')
    try {
      await loadTransactions(filters)
    } catch (loadError) {
      setError(getApiError(loadError, 'No se pudieron cargar los movimientos'))
    } finally {
      setLoading(false)
    }
  }, [loadTransactions])

  const saveTransaction = useCallback(async (payload, filters = {}) => {
    const body = {
      amount: Number(payload.amount),
      description: payload.description || null,
      date: payload.date,
      type: String(payload.type).toUpperCase(),
      categoryId: payload.categoryId,
    }
    const { data } = payload.id
      ? await api.put(`/transactions/${payload.id}`, body)
      : await api.post('/transactions', body)
    await Promise.all([
      loadTransactions(filters),
      loadSummary(summaryMonth),
      loadBudgets(summaryMonth),
    ])
    return normalizeTransaction(data.transaction)
  }, [loadTransactions, loadSummary, loadBudgets, summaryMonth])

  const deleteTransaction = useCallback(async (id, filters = {}) => {
    await api.delete(`/transactions/${id}`)
    await Promise.all([
      loadTransactions(filters),
      loadSummary(summaryMonth),
      loadBudgets(summaryMonth),
    ])
  }, [loadTransactions, loadSummary, loadBudgets, summaryMonth])

  const saveCategory = useCallback(async (payload) => {
    const body = {
      name: payload.name,
      type: String(payload.type || 'expense').toUpperCase(),
      color: payload.color || null,
    }
    const { data } = payload.id
      ? await api.put(`/categories/${payload.id}`, body)
      : await api.post('/categories', body)
    const category = normalizeCategory(data.category)

    const now = new Date()
    const month = now.getUTCMonth() + 1
    const year = now.getUTCFullYear()
    const existingBudget = budgets.find((budget) => budget.categoryId === category.id && budget.month === month && budget.year === year)

    if (category.type === 'expense' && Number(payload.budget) > 0) {
      const { data: budgetData } = await api.post('/budgets', {
        categoryId: category.id,
        month,
        year,
        limit: Number(payload.budget),
      })
      category.budget = Number(budgetData.budget.limit)
    } else if (existingBudget) {
      await api.delete(`/budgets/${existingBudget.id}`)
    }

    setCategories((previous) => previous.map((item) => (item.id === category.id ? category : item)))
    await loadBudgets(summaryMonth)
    return category
  }, [budgets, loadBudgets, summaryMonth])

  const deleteCategory = useCallback(async (id) => {
    await api.delete(`/categories/${id}`)
    setCategories((previous) => previous.filter((item) => item.id !== id))
    await loadBudgets(summaryMonth)
  }, [loadBudgets, summaryMonth])

  const value = useMemo(() => ({
    user,
    profile,
    categories,
    transactions,
    budgets,
    summary,
    summaryMonth,
    setSummaryMonth,
    initializing,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    updateProfile,
    loadSummary,
    refreshData,
    filterTransactions,
    saveTransaction,
    deleteTransaction,
    saveCategory,
    deleteCategory,
  }), [
    user, profile, categories, transactions, budgets, summary, summaryMonth,
    initializing, loading, error, signIn, signUp, signOut, updateProfile,
    loadSummary, refreshData, filterTransactions, saveTransaction, deleteTransaction,
    saveCategory, deleteCategory,
  ])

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
