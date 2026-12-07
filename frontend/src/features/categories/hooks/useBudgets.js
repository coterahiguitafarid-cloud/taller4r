import { useCallback, useEffect, useState } from 'react'
import { api, getApiError } from '../../../shared/services/api.js'

export function useBudgets(month, year) {
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (month) params.month = month
      if (year) params.year = year
      const { data } = await api.get('/budgets', { params })
      setBudgets(data.budgets || [])
    } catch (e) {
      setError(getApiError(e, 'No se pudieron cargar los presupuestos'))
    } finally {
      setLoading(false)
    }
  }, [month, year])

  useEffect(() => { load() }, [load])

  const saveBudget = async ({ categoryId, month: m, year: y, limit }) => {
    const { data } = await api.post('/budgets', { categoryId, month: m, year: y, limit: Number(limit) })
    setBudgets((prev) => {
      const idx = prev.findIndex((b) => b.id === data.budget.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = data.budget; return next }
      return [...prev, data.budget]
    })
    return data.budget
  }

  const deleteBudget = async (id) => {
    await api.delete(`/budgets/${id}`)
    setBudgets((prev) => prev.filter((b) => b.id !== id))
  }

  return { budgets, loading, error, reload: load, saveBudget, deleteBudget }
}
