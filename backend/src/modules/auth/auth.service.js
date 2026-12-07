import { AppError } from '../../utils/AppError.js'
import {
  accessTokenExpiresIn,
  generateRefreshToken,
  hashRefreshToken,
  refreshTokenExpiresAt,
  signAccessToken,
} from '../../utils/jwt.js'
import { hashPassword, verifyPassword } from '../../utils/password.js'
import { serializeUser } from '../users/user.serializer.js'
import { getProfile } from '../users/user.service.js'

const INVALID_CREDENTIALS = 'Correo o contraseña incorrectos'

async function createSession(prisma, user, meta = {}) {
  const refreshToken = generateRefreshToken()

  await prisma.session.create({
    data: {
      userId: user.id,
      refreshTokenHash: hashRefreshToken(refreshToken),
      expiresAt: refreshTokenExpiresAt(),
      userAgent: meta.userAgent || null,
      ipAddress: meta.ipAddress || null,
    },
  })

  return refreshToken
}

function buildAuthResponse(user, refreshToken) {
  return {
    user: serializeUser(user),
    accessToken: signAccessToken(user),
    refreshToken,
    tokenType: 'Bearer',
    expiresIn: accessTokenExpiresIn(),
  }
}

export async function register(prisma, input, meta = {}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })

  if (existing) {
    throw new AppError(409, 'El correo ya está registrado')
  }

  const passwordHash = await hashPassword(input.password)

  let user
  try {
    user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        password: passwordHash,
        currency: input.currency || 'USD',
        baseBudget: input.baseBudget === undefined ? null : input.baseBudget,
      },
    })
  } catch (error) {
    // Protege contra dos registros simultáneos con el mismo correo.
    if (error.code === 'P2002') {
      throw new AppError(409, 'El correo ya está registrado')
    }
    throw error
  }

  const refreshToken = await createSession(prisma, user, meta)

  return buildAuthResponse(user, refreshToken)
}

export async function login(prisma, input, meta = {}) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })

  if (!user) {
    throw new AppError(401, INVALID_CREDENTIALS)
  }

  const passwordMatches = await verifyPassword(input.password, user.password)

  if (!passwordMatches) {
    throw new AppError(401, INVALID_CREDENTIALS)
  }

  const refreshToken = await createSession(prisma, user, meta)

  return buildAuthResponse(user, refreshToken)
}

export async function refresh(prisma, rawRefreshToken, meta = {}) {
  const session = await prisma.session.findUnique({
    where: { refreshTokenHash: hashRefreshToken(rawRefreshToken) },
    include: { user: true },
  })

  const now = new Date()

  if (
    !session
    || !session.user
    || session.revokedAt
    || new Date(session.expiresAt).getTime() <= now.getTime()
  ) {
    throw new AppError(401, 'Sesión inválida o expirada')
  }

  // Rotación: el refresh token usado queda revocado y se emite uno nuevo.
  await prisma.session.update({
    where: { id: session.id },
    data: { revokedAt: now },
  })

  const newRefreshToken = await createSession(prisma, session.user, meta)

  return buildAuthResponse(session.user, newRefreshToken)
}

export async function logout(prisma, rawRefreshToken) {
  const session = await prisma.session.findUnique({
    where: { refreshTokenHash: hashRefreshToken(rawRefreshToken) },
  })

  if (!session || session.revokedAt) {
    return
  }

  await prisma.session.update({
    where: { id: session.id },
    data: { revokedAt: new Date() },
  })
}

export async function logoutAll(prisma, userId) {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
}

export async function getCurrentUser(prisma, userId) {
  return getProfile(prisma, userId)
}
