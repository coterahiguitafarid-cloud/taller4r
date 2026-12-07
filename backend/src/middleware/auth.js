import { AppError } from '../utils/AppError.js'
import { verifyAccessToken } from '../utils/jwt.js'

/**
 * Exige un Bearer token JWT válido y deja la identidad en req.user.
 */
export function requireAuth(req, res, next) {
  const header = req.get('authorization') || ''
  const [scheme, token, ...rest] = header.split(' ')

  if (scheme !== 'Bearer' || !token || rest.length > 0) {
    return next(new AppError(401, 'Token de acceso requerido'))
  }

  try {
    const payload = verifyAccessToken(token)
    req.user = {
      id: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : null,
    }
    return next()
  } catch (error) {
    return next(error)
  }
}
