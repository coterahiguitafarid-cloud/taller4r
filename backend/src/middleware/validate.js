import { AppError } from '../utils/AppError.js'

/**
 * Valida y normaliza una parte de la request con un schema de Zod.
 * Devuelve 422 con el detalle de cada campo inválido.
 */
export function validate(schema, source = 'body') {
  return function validateMiddleware(req, res, next) {
    const result = schema.safeParse(req[source])

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }))

      return next(new AppError(422, 'Datos de entrada inválidos', details))
    }

    req[source] = result.data
    return next()
  }
}
