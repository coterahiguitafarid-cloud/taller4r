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

    // Express 5 expone req.query mediante un getter de solo lectura. Guarda
    // los valores validados aparte y deja el resto de fuentes compatibles.
    if (source === 'query') {
      req.validatedQuery = result.data
    } else {
      req[source] = result.data
    }
    return next()
  }
}
