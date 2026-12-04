import jwt from 'jsonwebtoken'
import { getJwtSecret } from '../config/auth.js'
import { httpError } from '../utils/http-error.js'

export function requireAuth(req, res, next) {
  const authorization = req.get('authorization')
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(httpError(401, 'A bearer token is required'))
  }

  try {
    const payload = jwt.verify(authorization.slice(7), getJwtSecret())
    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      return next(httpError(401, 'Invalid authentication token'))
    }

    req.user = { id: payload.sub }
    return next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(httpError(401, 'Invalid or expired authentication token'))
    }
    return next(error)
  }
}
