/**
 * Envuelve controladores async para que cualquier promesa rechazada
 * llegue al middleware central de errores.
 */
export function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}
