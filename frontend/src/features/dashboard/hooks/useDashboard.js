import { useCallback, useEffect, useState } from 'react'
import { api, getApiError } from '../../../shared/services/api.js'

export function useDashboard() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0, byCategory: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (m = month) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/transactions/summary', { params: { month: m } })
      setSummary({
        income: data.income || 0,
        expenses: data.expenses || 0,
        balance: data.balance || 0,
        byCategory: data.byCategory || [],
      })
    } catch (e) {
      setError(getApiError(e, 'No se pudo cargar el resumen'))
    } finally {
      setLoading(false)
    }
  }, [month])

  useEffect(() => { load(month) }, [month, load])

  return { month, setMonth, summary, loading, error, reload: () => load(month) }
}
