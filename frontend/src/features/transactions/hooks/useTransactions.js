import { useCallback, useEffect, useState } from 'react'
import { api, getApiError } from '../../../shared/services/api.js'

const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v !== undefined && v !== null))

export function useTransactions(initialFilters = {}) {
  const [transactions, setTransactions] = useState([])
  const [filters, setFilters] = useState({ search: '', type: '', categoryId: '', from: '', to: '', ...initialFilters })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (f = filters) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/transactions', { params: clean(f) })
      setTransactions(data.transactions || [])
    } catch (e) {
      setError(getApiError(e, 'No se pudieron cargar las transacciones'))
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load(filters) }, []) // eslint-disable-line

  const applyFilters = async (next) => {
    const merged = { ...filters, ...next }
    setFilters(merged)
    await load(merged)
  }

  const saveTransaction = async (payload) => {
    const body = {
      amount: Number(payload.amount),
      description: payload.description || null,
      date: payload.date,
      type: payload.type,
      categoryId: payload.categoryId,
    }
    if (payload.id) {
      const { data } = await api.put(`/transactions/${payload.id}`, body)
      setTransactions((prev) => prev.map((t) => (t.id === payload.id ? data.transaction : t)))
      return data.transaction
    }
    const { data } = await api.post('/transactions', body)
    setTransactions((prev) => [data.transaction, ...prev])
    return data.transaction
  }

  const deleteTransaction = async (id) => {
    await api.delete(`/transactions/${id}`)
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  return { transactions, filters, setFilters, loading, error, reload: () => load(filters), applyFilters, saveTransaction, deleteTransaction }
}
