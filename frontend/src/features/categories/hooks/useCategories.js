import { useCallback, useEffect, useState } from 'react'
import { api, getApiError } from '../../../shared/services/api.js'

export function useCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/categories')
      setCategories(data.categories || [])
    } catch (e) {
      setError(getApiError(e, 'No se pudieron cargar las categorías'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const saveCategory = async (payload) => {
    if (payload.id) {
      const { data } = await api.put(`/categories/${payload.id}`, { name: payload.name, color: payload.color || null })
      setCategories((prev) => prev.map((c) => (c.id === payload.id ? data.category : c)))
      return data.category
    }
    const { data } = await api.post('/categories', { name: payload.name, color: payload.color || null })
    setCategories((prev) => [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name)))
    return data.category
  }

  const deleteCategory = async (id) => {
    await api.delete(`/categories/${id}`)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  return { categories, loading, error, reload: load, saveCategory, deleteCategory }
}
