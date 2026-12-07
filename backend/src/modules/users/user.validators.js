import { z } from 'zod'

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'El correo es obligatorio')
  .max(254, 'El correo es demasiado largo')
  .transform((value) => value.toLowerCase())
  .refine(
    (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    'El correo no tiene un formato válido',
  )

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'El nombre debe tener al menos 2 caracteres')
  .max(80, 'El nombre no puede superar los 80 caracteres')

export const currencySchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .refine(
    (value) => /^[A-Z]{3}$/.test(value),
    'La moneda debe ser un código ISO de 3 letras (ej. USD, MXN, COP)',
  )

const moneyInputSchema = z
  .union([
    z.number(),
    z.string().trim().min(1, 'El presupuesto base no puede estar vacío'),
  ])
  .transform((value) => (typeof value === 'string' ? Number(value) : value))
  .refine((value) => Number.isFinite(value), 'El presupuesto base debe ser un número válido')
  .refine((value) => value >= 0, 'El presupuesto base no puede ser negativo')
  .refine(
    (value) => value <= 9_999_999_999.99,
    'El presupuesto base excede el máximo permitido',
  )

export const baseBudgetSchema = moneyInputSchema.nullable()

export const updateProfileSchema = z
  .object({
    name: nameSchema.optional(),
    currency: currencySchema.optional(),
    baseBudget: baseBudgetSchema.optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    'Envía al menos un campo para actualizar',
  )
