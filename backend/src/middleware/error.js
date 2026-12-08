import { AppError } from '../utils/AppError.js'

export function notFound(req, res, next) {
  next(new AppError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`))
}

const PRISMA_ERRORS = {
  P2002: { status: 409, message: 'Ya existe un registro con esos datos' },
  P2003: { status: 400, message: 'Referencia inválida en los datos enviados' },
  P2025: { status: 404, message: 'Recurso no encontrado' },
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err)
  }

  let status = err.status || 500
  let message = err.message || 'Error interno del servidor'
  let details = err.details

  if (err.code && PRISMA_ERRORS[err.code]) {
    status = PRISMA_ERRORS[err.code].status
    message = PRISMA_ERRORS[err.code].message
  }

  if (err.type === 'entity.parse.failed') {
    status = 400
    message = 'El cuerpo de la solicitud no es un JSON válido'
  }

  if (status >= 500) {
    console.error(err)
    if (process.env.NODE_ENV === 'production') {
      message = 'Error interno del servidor'
    }
  }

  res.status(status).json({
    message,
    ...(details !== undefined && { details }),
    ...(process.env.NODE_ENV !== 'production' && status >= 500 && { stack: err.stack }),
  })
}
