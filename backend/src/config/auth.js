export function getJwtSecret() {
  const secret = process.env.JWT_SECRET

  if (!secret || secret.length < 32 || secret === 'change-me') {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 characters')
  }

  return secret
}

export function assertJwtSecret() {
  getJwtSecret()
}
