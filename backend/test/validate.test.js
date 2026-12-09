import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import request from 'supertest'
import { z } from 'zod'
import { validate } from '../src/middleware/validate.js'

test('validate guarda query normalizado sin asignar sobre req.query en Express 5', async () => {
  const app = express()
  const schema = z.object({ search: z.string().trim() })

  app.get('/items', validate(schema, 'query'), (req, res) => {
    res.json({ validated: req.validatedQuery, original: req.query })
  })

  const response = await request(app).get('/items?search=%20comida%20')

  assert.equal(response.status, 200)
  assert.deepEqual(response.body.validated, { search: 'comida' })
  assert.deepEqual(response.body.original, { search: ' comida ' })
})
