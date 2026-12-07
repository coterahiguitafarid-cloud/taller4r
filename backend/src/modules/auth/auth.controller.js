import {
  getCurrentUser,
  login,
  logout,
  logoutAll,
  refresh,
  register,
} from './auth.service.js'

function sessionMeta(req) {
  return {
    ipAddress: req.ip || null,
    userAgent: req.get('user-agent') || null,
  }
}

export async function registerUser(req, res) {
  const payload = await register(req.app.locals.prisma, req.body, sessionMeta(req))
  res.status(201).json(payload)
}

export async function loginUser(req, res) {
  const payload = await login(req.app.locals.prisma, req.body, sessionMeta(req))
  res.json(payload)
}

export async function refreshSession(req, res) {
  const payload = await refresh(req.app.locals.prisma, req.body.refreshToken, sessionMeta(req))
  res.json(payload)
}

export async function logoutUser(req, res) {
  await logout(req.app.locals.prisma, req.body.refreshToken)
  res.status(204).send()
}

export async function logoutAllSessions(req, res) {
  await logoutAll(req.app.locals.prisma, req.user.id)
  res.status(204).send()
}

export async function getAuthenticatedUser(req, res) {
  const user = await getCurrentUser(req.app.locals.prisma, req.user.id)
  res.json({ user })
}
