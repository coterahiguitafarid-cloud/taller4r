import './helpers/env.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createTestContext } from './helpers/testApp.js'
import { signAccessToken } from '../src/utils/jwt.js'

const BASE_USER = {
  name: 'Carlos Ruiz',
  email: 'carlos@example.com',
  password: 'Segura1234',
  currency: 'USD',
  baseBudget: 1000,
}

async function register(app) {
  return request(app).post('/api/auth/register').send(BASE_USER)
}

function bearer(token) {
  return `Bearer ${token}`
}

test('PATCH /api/users/me actualiza nombre, moneda y presupuesto base', async () => {
  const { app, users } = await createTestContext()
  const { body } = await register(app)

  const update = await request(app)
    .patch('/api/users/me')
    .set('Authorization', bearer(body.accessToken))
    .send({ name: 'Carlos Andrés', currency: 'cop', baseBudget: '2500.75' })

  assert.equal(update.status, 200)
  assert.equal(update.body.user.name, 'Carlos Andrés')
  assert.equal(update.body.user.currency, 'COP')
  assert.equal(update.body.user.baseBudget, 2500.75)
  assert.equal(update.body.user.password, undefined)

  assert.equal(users[0].name, 'Carlos Andrés')
  assert.equal(users[0].currency, 'COP')

  const profile = await request(app)
    .get('/api/users/me')
    .set('Authorization', bearer(body.accessToken))

  assert.equal(profile.status, 200)
  assert.equal(profile.body.user.currency, 'COP')
  assert.equal(profile.body.user.baseBudget, 2500.75)
})

test('PATCH /api/users/me permite limpiar el presupuesto base', async () => {
  const { app } = await createTestContext()
  const { body } = await register(app)

  const update = await request(app)
    .patch('/api/users/me')
    .set('Authorization', bearer(body.accessToken))
    .send({ baseBudget: null })

  assert.equal(update.status, 200)
  assert.equal(update.body.user.baseBudget, null)
})

test('PATCH /api/users/me valida moneda, presupuesto y cuerpo vacío', async () => {
  const { app } = await createTestContext()
  const { body } = await register(app)

  const invalidCurrency = await request(app)
    .patch('/api/users/me')
    .set('Authorization', bearer(body.accessToken))
    .send({ currency: 'PESOS' })

  const negativeBudget = await request(app)
    .patch('/api/users/me')
    .set('Authorization', bearer(body.accessToken))
    .send({ baseBudget: -1 })

  const emptyBody = await request(app)
    .patch('/api/users/me')
    .set('Authorization', bearer(body.accessToken))
    .send({})

  assert.equal(invalidCurrency.status, 422)
  assert.equal(negativeBudget.status, 422)
  assert.equal(emptyBody.status, 422)
})

test('GET y PATCH /api/users/me requieren autenticación', async () => {
  const { app } = await createTestContext()

  const getProfile = await request(app).get('/api/users/me')
  const updateProfile = await request(app).patch('/api/users/me').send({ currency: 'EUR' })

  assert.equal(getProfile.status, 401)
  assert.equal(updateProfile.status, 401)
})

test('GET /api/users/me devuelve 404 si el usuario del token ya no existe', async () => {
  const { app } = await createTestContext()
  const token = signAccessToken({ id: 'usr_inexistente', email: 'nadie@example.com' })

  const response = await request(app)
    .get('/api/users/me')
    .set('Authorization', bearer(token))

  assert.equal(response.status, 404)
  assert.equal(response.body.message, 'Usuario no encontrado')
})
