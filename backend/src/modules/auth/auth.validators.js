import { z } from 'zod'
import {
  baseBudgetSchema,
  currencySchema,
  emailSchema,
  nameSchema,
} from '../users/user.validators.js'

const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(72, 'La contraseña no puede superar los 72 caracteres')
  .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra')
  .regex(/\d/, 'La contraseña debe incluir al menos un número')

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  currency: currencySchema.optional(),
  baseBudget: baseBudgetSchema.optional(),
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria')
    .max(72, 'La contraseña no puede superar los 72 caracteres'),
})

export const refreshSchema = z.object({
  refreshToken: z
    .string()
    .trim()
    .min(20, 'El refresh token no es válido')
    .max(512, 'El refresh token no es válido'),
})
