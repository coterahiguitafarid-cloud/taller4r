import { getProfile, updateProfile } from './user.service.js'

export async function getMe(req, res) {
  const user = await getProfile(req.app.locals.prisma, req.user.id)
  res.json({ user })
}

export async function updateMe(req, res) {
  const user = await updateProfile(req.app.locals.prisma, req.user.id, req.body)
  res.json({ user })
}
