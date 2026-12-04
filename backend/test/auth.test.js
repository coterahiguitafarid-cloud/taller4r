import test from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import { requireAuth } from '../src/middleware/auth.js'

const secret = 'test-secret-with-more-than-32-characters'

function runAuth(authorization) {
  const req = { get: () => authorization }
  let nextError
  let nextCalled = false
  requireAuth(req, {}, (error) => {
    nextError = error
    nextCalled = true
  })
  return { req, nextError, nextCalled }
}

test('requireAuth rejects missing bearer tokens', () => {
  const result = runAuth(undefined)
  assert.equal(result.nextCalled, true)
  assert.equal(result.nextError.status, 401)
})

test('requireAuth sets identity only from a verified token subject', () => {
  process.env.JWT_SECRET = secret
  const token = jwt.sign({}, secret, { subject: 'user-123', expiresIn: '1h' })
  const result = runAuth(`Bearer ${token}`)

  assert.equal(result.nextCalled, true)
  assert.equal(result.nextError, undefined)
  assert.deepEqual(result.req.user, { id: 'user-123' })
})

test('requireAuth rejects an invalid signature', () => {
  process.env.JWT_SECRET = secret
  const token = jwt.sign({}, 'a-different-secret', { subject: 'user-123' })
  const result = runAuth(`Bearer ${token}`)

  assert.equal(result.nextCalled, true)
  assert.equal(result.nextError.status, 401)
})
