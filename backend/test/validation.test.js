import test from 'node:test'
import assert from 'node:assert/strict'
import {
  dateValue,
  enumValue,
  integerValue,
  moneyValue,
  stringValue,
} from '../src/utils/validation.js'

test('moneyValue accepts positive values with at most two decimal places', () => {
  assert.equal(moneyValue('250.5'), '250.5')
  assert.equal(moneyValue(12.25), '12.25')
})

test('moneyValue rejects zero, negative, excessive precision, and overflow', () => {
  for (const value of ['0', '-1', '1.001', '10000000000']) {
    assert.throws(() => moneyValue(value), { status: 400 })
  }
})

test('dateValue rejects impossible calendar dates', () => {
  assert.throws(() => dateValue('2025-02-29'), { status: 400 })
  assert.throws(() => dateValue('02/29/2024'), { status: 400 })
  assert.equal(dateValue('2024-02-29').toISOString(), '2024-02-29T00:00:00.000Z')
})

test('integerValue enforces the inclusive range', () => {
  assert.equal(integerValue('12', 'month', 1, 12), 12)
  assert.throws(() => integerValue('13', 'month', 1, 12), { status: 400 })
  assert.throws(() => integerValue('1.5', 'month', 1, 12), { status: 400 })
})

test('enumValue and stringValue reject invalid user input', () => {
  assert.equal(enumValue('EXPENSE', 'type', ['INCOME', 'EXPENSE']), 'EXPENSE')
  assert.throws(() => enumValue('expense', 'type', ['INCOME', 'EXPENSE']), { status: 400 })
  assert.throws(() => stringValue('  ', 'name'), { status: 400 })
})
