import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { AppError } from './AppError.js'

const JWT_ISSUER = 'finanzas-api'
const JWT_AUDIENCE = 'finanzas-app'
const DEFAULT_ACCESS_TTL = '15m'
const DEFAULT_REFRESH_DAYS = 7

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new AppError(500, 'JWT_SECRET no está configurado en el servidor')
  }
  return secret
}

export function accessTokenExpiresIn() {
  return process.env.JWT_ACCESS_EXPIRES_IN || DEFAULT_ACCESS_TTL
}

export function refreshTokenExpiresAt() {
  const parsed = Number.parseInt(process.env.JWT_REFRESH_EXPIRES_DAYS || '', 10)
  const days = Number.isInteger(parsed) && parsed > 0 && parsed <= 365 ? parsed : DEFAULT_REFRESH_DAYS
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
}

export function signAccessToken(user) {
  return jwt.sign(
    { email: user.email, type: 'access' },
    getJwtSecret(),
    {
      subject: user.id,
      expiresIn: accessTokenExpiresIn(),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithm: 'HS256',
    },
  )
}

export function verifyAccessToken(token) {
  const secret = getJwtSecret()

  try {
    const payload = jwt.verify(token, secret, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ['HS256'],
    })

    if (
      typeof payload !== 'object'
      || payload === null
      || payload.type !== 'access'
      || typeof payload.sub !== 'string'
      || !payload.sub
    ) {
      throw new Error('Token payload inválido')
    }

    return payload
  } catch {
    throw new AppError(401, 'Token de acceso inválido o expirado')
  }
}

export function generateRefreshToken() {
  return crypto.randomBytes(48).toString('base64url')
}

export function hashRefreshToken(refreshToken) {
  return crypto.createHash('sha256').update(refreshToken).digest('hex')
}
