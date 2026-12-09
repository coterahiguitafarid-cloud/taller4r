import axios from 'axios'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '')

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

const ACCESS_KEY = 'accessToken'
const REFRESH_KEY = 'refreshToken'
const USER_KEY = 'user'

export function getStoredSession() {
  let user = null
  try {
    user = JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    user = null
  }
  return {
    accessToken: localStorage.getItem(ACCESS_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
    user,
  }
}

export function setSession({ accessToken, refreshToken, user } = {}) {
  if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken)
  else localStorage.removeItem(ACCESS_KEY)
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
  else localStorage.removeItem(REFRESH_KEY)
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
  else localStorage.removeItem(USER_KEY)
}

export function clearSession() {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshing = null

export function renewStoredSession() {
  const refreshToken = localStorage.getItem(REFRESH_KEY)
  if (!refreshToken) return Promise.reject(new Error('No hay una sesión para renovar'))

  if (!refreshing) {
    refreshing = api.post('/auth/refresh', { refreshToken })
      .then(({ data }) => {
        setSession(data)
        return data
      })
      .finally(() => { refreshing = null })
  }

  return refreshing
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {}
    const status = error.response?.status
    const refreshToken = localStorage.getItem(REFRESH_KEY)
    const isAuthCall = /\/auth\/(login|register|refresh|logout)/.test(original.url || '')

    if (status === 401 && refreshToken && !original._retry && !isAuthCall) {
      original._retry = true
      try {
        const session = await renewStoredSession()
        original.headers = { ...(original.headers || {}), Authorization: `Bearer ${session.accessToken}` }
        return api(original)
      } catch (refreshError) {
        clearSession()
        window.dispatchEvent(new Event('auth:logout'))
        return Promise.reject(refreshError)
      } finally {
        refreshing = null
      }
    }

    return Promise.reject(error)
  },
)

export function getApiError(error, fallback = 'Ocurrió un error. Intenta de nuevo.') {
  const data = error?.response?.data
  if (Array.isArray(data?.details) && data.details.length) {
    return data.details.map((detail) => detail.message).join('. ')
  }
  return data?.message || error?.message || fallback
}
