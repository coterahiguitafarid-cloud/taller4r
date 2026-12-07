import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, clearSession, getStoredSession, setSession } from '../../../shared/services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const stored = getStoredSession()
  const [user, setUser] = useState(stored.user)
  const [loading, setLoading] = useState(!!stored.accessToken && !stored.user)

  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('auth:logout', onLogout)
    return () => window.removeEventListener('auth:logout', onLogout)
  }, [])

  useEffect(() => {
    let active = true
    const { accessToken } = getStoredSession()
    if (!accessToken) { setLoading(false); return }
    api.get('/auth/me')
      .then((res) => { if (!active) return; setUser(res.data.user); localStorage.setItem('user', JSON.stringify(res.data.user)) })
      .catch(() => { if (!active) return; clearSession(); setUser(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    setSession(data)
    setUser(data.user)
    return data.user
  }

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    setSession(data)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    const rt = localStorage.getItem('refreshToken')
    try { if (rt) await api.post('/auth/logout', { refreshToken: rt }) } catch {}
    clearSession()
    setUser(null)
  }

  const refreshProfile = async () => {
    const { data } = await api.get('/auth/me')
    setUser(data.user)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data.user
  }

  const value = useMemo(() => ({ user, loading, isAuthenticated: !!user, login, register, logout, refreshProfile, setUser }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
