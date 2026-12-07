import './helpers/env.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { createTestContext } from './helpers/testApp.js'

const BASE_USER = {
  name: 'Ana Pérez',
  email: 'ana@example.com',
  password: 'Secreta123',
  currency: 'MXN',
  baseBudget: 12000.5,
}

function register(app, overrides = {}) {
  return request(app)
    .post('/api/auth/register')
    .send({ ...BASE_USER, ...overrides })
}

function bearer(token) {
  return `Bearer ${token}`
}

test('POST /api/auth/register crea el usuario, hashea la contraseña y emite tokens', async () => {
  const { app, users, sessions } = await createTestContext()

  const response = await register(app, { email: 'ANA@Example.com' })

  assert.equal(response.status, 201)
  assert.equal(response.body.user.email, 'ana@example.com')
  assert.equal(response.body.user.currency, 'MXN')
  assert.equal(response.body.user.baseBudget, 12000.5)
  assert.equal(response.body.user.password, undefined)
  assert.equal(typeof response.body.accessToken, 'string')
  assert.equal(typeof response.body.refreshToken, 'string')
  assert.equal(response.body.tokenType, 'Bearer')
  assert.equal(response.body.expiresIn, '15m')

  assert.equal(users.length, 1)
  assert.notEqual(users[0].password, BASE_USER.password)
  assert.equal(await bcrypt.compare(BASE_USER.password, users[0].password), true)

  assert.equal(sessions.length, 1)
  assert.notEqual(sessions[0].refreshTokenHash, response.body.refreshToken)
  assert.equal(sessions[0].revokedAt, null)
})

test('POST /api/auth/register rechaza correos duplicados', async () => {
  const { app, users } = await createTestContext()

  assert.equal((await register(app)).status, 201)
  const duplicate = await register(app, { name: 'Otra Persona' })

  assert.equal(duplicate.status, 409)
  assert.equal(duplicate.body.message, 'El correo ya está registrado')
  assert.equal(users.length, 1)
})

test('POST /api/auth/register valida nombre, correo, contraseña y moneda', async () => {
  const { app } = await createTestContext()

  const response = await register(app, {
    name: 'A',
    email: 'no-es-un-correo',
    password: 'corta',
    currency: 'pesos',
    baseBudget: -10,
  })

  assert.equal(response.status, 422)
  assert.equal(response.body.message, 'Datos de entrada inválidos')

  const fields = response.body.details.map((detail) => detail.field)
  assert.ok(fields.includes('name'))
  assert.ok(fields.includes('email'))
  assert.ok(fields.includes('password'))
  assert.ok(fields.includes('currency'))
  assert.ok(fields.includes('baseBudget'))
})

test('POST /api/auth/login acepta credenciales válidas y rechaza inválidas sin filtrar datos', async () => {
  const { app, sessions } = await createTestContext()
  await register(app)

  const success = await request(app)
    .post('/api/auth/login')
    .send({ email: 'ANA@EXAMPLE.COM', password: BASE_USER.password })

  assert.equal(success.status, 200)
  assert.equal(success.body.user.email, 'ana@example.com')
  assert.equal(typeof success.body.accessToken, 'string')
  assert.equal(typeof success.body.refreshToken, 'string')
  assert.equal(sessions.length, 2)

  const wrongPassword = await request(app)
    .post('/api/auth/login')
    .send({ email: BASE_USER.email, password: 'Incorrecta123' })

  const unknownEmail = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nadie@example.com', password: 'Incorrecta123' })

  assert.equal(wrongPassword.status, 401)
  assert.equal(unknownEmail.status, 401)
  assert.equal(wrongPassword.body.message, 'Correo o contraseña incorrectos')
  assert.equal(unknownEmail.body.message, wrongPassword.body.message)
})

test('GET /api/auth/me y /api/users/me exigen un access token válido', async () => {
  const { app } = await createTestContext()
  const { body } = await register(app)

  const withoutToken = await request(app).get('/api/auth/me')
  const invalidToken = await request(app).get('/api/auth/me').set('Authorization', bearer('token-invalido'))
  const authMe = await request(app).get('/api/auth/me').set('Authorization', bearer(body.accessToken))
  const usersMe = await request(app).get('/api/users/me').set('Authorization', bearer(body.accessToken))

  assert.equal(withoutToken.status, 401)
  assert.equal(invalidToken.status, 401)
  assert.equal(authMe.status, 200)
  assert.equal(usersMe.status, 200)
  assert.equal(authMe.body.user.email, BASE_USER.email)
  assert.equal(usersMe.body.user.email, BASE_USER.email)
  assert.equal(authMe.body.user.password, undefined)
})

test('POST /api/auth/refresh rota el refresh token y revoca el anterior', async () => {
  const { app, sessions } = await createTestContext()
  const { body } = await register(app)

  const refreshed = await request(app)
    .post('/api/auth/refresh')
    .send({ refreshToken: body.refreshToken })

  assert.equal(refreshed.status, 200)
  assert.notEqual(refreshed.body.refreshToken, body.refreshToken)
  assert.equal(refreshed.body.user.email, BASE_USER.email)
  assert.equal(sessions.length, 2)
  assert.ok(sessions[0].revokedAt instanceof Date)

  const replay = await request(app)
    .post('/api/auth/refresh')
    .send({ refreshToken: body.refreshToken })

  assert.equal(replay.status, 401)

  const rotated = await request(app)
    .post('/api/auth/refresh')
    .send({ refreshToken: refreshed.body.refreshToken })

  assert.equal(rotated.status, 200)
  assert.equal(rotated.body.user.id, body.user.id)
})

test('POST /api/auth/logout revoca la sesión y es idempotente', async () => {
  const { app, sessions } = await createTestContext()
  const { body } = await register(app)

  assert.equal((await request(app).post('/api/auth/logout').send({})).status, 422)

  const logout = await request(app)
    .post('/api/auth/logout')
    .send({ refreshToken: body.refreshToken })

  assert.equal(logout.status, 204)
  assert.ok(sessions[0].revokedAt instanceof Date)

  const secondLogout = await request(app)
    .post('/api/auth/logout')
    .send({ refreshToken: body.refreshToken })

  assert.equal(secondLogout.status, 204)

  const refreshAfterLogout = await request(app)
    .post('/api/auth/refresh')
    .send({ refreshToken: body.refreshToken })

  assert.equal(refreshAfterLogout.status, 401)
})

test('POST /api/auth/logout-all revoca todas las sesiones del usuario', async () => {
  const { app, sessions } = await createTestContext()
  await register(app)
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: BASE_USER.email, password: BASE_USER.password })

  assert.equal(sessions.length, 2)

  const logoutAll = await request(app)
    .post('/api/auth/logout-all')
    .set('Authorization', bearer(login.body.accessToken))

  assert.equal(logoutAll.status, 204)
  assert.ok(sessions.every((session) => session.revokedAt instanceof Date))

  const firstRefresh = await request(app)
    .post('/api/auth/refresh')
    .send({ refreshToken: login.body.refreshToken })

  assert.equal(firstRefresh.status, 401)
})
