import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

let accessToken = localStorage.getItem('accessToken')
let refreshToken = localStorage.getItem('refreshToken')

export function getStoredSession() {
  return {
    accessToken: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }
}

export function setSession({ accessToken: at, refreshToken: rt, user }) {
  accessToken = at || null
  refreshToken = rt || null
  if (at) localStorage.setItem('accessToken', at); else localStorage.removeItem('accessToken')
  if (rt) localStorage.setItem('refreshToken', rt); else localStorage.removeItem('refreshToken')
  if (user) localStorage.setItem('user', JSON.stringify(user)); else localStorage.removeItem('user')
}

export function clearSession() {
  accessToken = null
  refreshToken = null
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('user')
}

api.interceptors.request.use((config) => {
  const token = accessToken || localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshing = null
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {}
    const status = error.response?.status
    const rt = refreshToken || localStorage.getItem('refreshToken')
    if (status === 401 && rt && !original._retry && !String(original.url).includes('/auth/login') && !String(original.url).includes('/auth/refresh')) {
      original._retry = true
      try {
        refreshing = refreshing || api.post('/auth/refresh', { refreshToken: rt }).then((r) => r.data)
        const data = await refreshing
        refreshing = null
        setSession({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user })
        original.headers = original.headers || {}
        original.headers.Authorization = `Bearer ${data.accessToken}`
        return api(original)
      } catch (e) {
        refreshing = null
        clearSession()
        window.dispatchEvent(new Event('auth:logout'))
        return Promise.reject(e)
      }
    }
    return Promise.reject(error)
  },
)

export function getApiError(error, fallback = 'Ocurrió un error') {
  const data = error?.response?.data
  if (data?.details?.length) return data.details.map((d) => d.message).join('. ')
  return data?.message || error?.message || fallback
}
