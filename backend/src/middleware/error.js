export function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(err, req, res, next) {
  console.error(err)
  const prismaStatuses = {
    P2002: 409,
    P2003: 409,
    P2014: 409,
    P2025: 404,
  }
  const status = err.status || prismaStatuses[err.code] || 500
  const message =
    err.code === 'P2002'
      ? 'A record with the same unique value already exists'
      : err.code === 'P2003' || err.code === 'P2014'
        ? 'The record is still referenced by related data'
        : err.code === 'P2025'
          ? 'Record not found'
          : err.message || 'Internal server error'

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  })
}
