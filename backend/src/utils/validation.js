import { httpError } from './http-error.js'

const MAX_AMOUNT = 9999999999.99

export function objectBody(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw httpError(400, 'Request body must be a JSON object')
  }
  return value
}

export function stringValue(value, field, { min = 1, max = 255 } = {}) {
  if (typeof value !== 'string') {
    throw httpError(400, `${field} must be a string`)
  }

  const normalized = value.trim()
  if (normalized.length < min || normalized.length > max) {
    throw httpError(400, `${field} must be between ${min} and ${max} characters`)
  }

  return normalized
}

export function optionalText(body, field, max = 500) {
  if (!(field in body)) return undefined
  if (body[field] === null || body[field] === '') return null
  return stringValue(body[field], field, { min: 0, max }) || null
}

export function moneyValue(value, field = 'amount') {
  const amount = typeof value === 'number' ? String(value) : value
  if (
    typeof amount !== 'string' ||
    !/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount.trim()) ||
    Number(amount) <= 0 ||
    Number(amount) > MAX_AMOUNT
  ) {
    throw httpError(400, `${field} must be a positive amount with at most 2 decimal places`)
  }

  return amount.trim()
}

export function dateValue(value, field = 'date') {
  if (typeof value !== 'string') {
    throw httpError(400, `${field} must be an ISO date or datetime`)
  }

  if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(value)) {
    throw httpError(400, `${field} must be an ISO date or datetime`)
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw httpError(400, `${field} must be a valid ISO date or datetime`)
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value) && date.toISOString().slice(0, 10) !== value) {
    throw httpError(400, `${field} must be a valid calendar date`)
  }

  return date
}

export function integerValue(value, field, min, max) {
  const integer = typeof value === 'number' ? value : Number(value)
  if (!Number.isInteger(integer) || integer < min || integer > max) {
    throw httpError(400, `${field} must be an integer between ${min} and ${max}`)
  }
  return integer
}

export function enumValue(value, field, allowedValues) {
  if (!allowedValues.includes(value)) {
    throw httpError(400, `${field} must be one of: ${allowedValues.join(', ')}`)
  }
  return value
}

export function queryString(query, field, max = 255) {
  if (query[field] === undefined) return undefined
  return stringValue(query[field], field, { max })
}
