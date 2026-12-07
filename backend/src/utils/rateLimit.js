import { AppError } from './AppError.js'

const buckets = new Map()
const MAX_BUCKETS = 2000

/**
 * Rate limiter en memoria, sin dependencias externas.
 * Suficiente para una sola instancia; para varias instancias usar Redis.
 */
export function rateLimit({ windowMs, max, message }) {
  return function rateLimitMiddleware(req, res, next) {
    if (process.env.NODE_ENV === 'test' || process.env.DISABLE_RATE_LIMIT === 'true') {
      return next()
    }

    const now = Date.now()
    const key = `${req.ip}:${req.baseUrl}${req.path}`
    let bucket = buckets.get(key)

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs }
      buckets.set(key, bucket)
    }

    bucket.count += 1
    const remaining = Math.max(max - bucket.count, 0)

    res.setHeader('RateLimit-Limit', String(max))
    res.setHeader('RateLimit-Remaining', String(remaining))

    if (bucket.count > max) {
      const retryAfter = Math.max(Math.ceil((bucket.resetAt - now) / 1000), 1)
      res.setHeader('Retry-After', String(retryAfter))
      return next(new AppError(429, message || 'Demasiadas solicitudes. Intenta de nuevo más tarde.'))
    }

    if (buckets.size > MAX_BUCKETS) {
      for (const [bucketKey, storedBucket] of buckets) {
        if (storedBucket.resetAt <= now) {
          buckets.delete(bucketKey)
        }
      }
    }

    return next()
  }
}
