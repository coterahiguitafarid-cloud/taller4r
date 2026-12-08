# Backend - Administrador de Finanzas Personales

API con Node.js + Express + Prisma + PostgreSQL + Swagger.

## Stack
- Express 5 (ESM)
- Prisma ORM (PostgreSQL)
- JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`)
- Validación de entrada con Zod
- Swagger UI (`swagger-jsdoc` + `swagger-ui-express`)
- Pruebas de endpoints con `node:test` + `supertest`

## Setup
1. Copiar `.env.example` a `.env` y configurar `DATABASE_URL` y un `JWT_SECRET` largo.
2. Instalar dependencias: `npm install`
3. Generar cliente Prisma: `npm run prisma:generate`
4. Aplicar migraciones: `npm run prisma:migrate -- --name auth_sessions`
5. Ejecutar en desarrollo: `npm run dev`

## Pruebas
```bash
npm test
```

Las pruebas usan un doble en memoria de Prisma, por lo que no requieren PostgreSQL ni un archivo `.env`.
Cubren registro, login, perfil, refresh/logout, middleware JWT, validaciones y manejo de errores.

## Autenticación y seguridad
- La contraseña se almacena únicamente como hash bcrypt (12 rondas por defecto).
- `accessToken`: JWT firmado con HS256, expira en 15 minutos por defecto (`JWT_ACCESS_EXPIRES_IN`).
- `refreshToken`: token opaco aleatorio. En la base de datos solo se guarda su hash SHA-256.
- Cada refresh crea una fila en `Session` y **rota** el token: el anterior queda revocado.
- `POST /api/auth/logout` revoca la sesión actual y `POST /api/auth/logout-all` revoca todas.
- Middleware `requireAuth` valida `Authorization: Bearer <accessToken>` y deja `req.user`.
- Rate limiting básico en memoria para registro, login y refresh.
- La API nunca devuelve `password` ni el hash en las respuestas.

## Endpoints
| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Estado del servicio |
| POST | `/api/auth/register` | No | Registro + tokens |
| POST | `/api/auth/login` | No | Login + tokens |
| POST | `/api/auth/refresh` | No | Renueva tokens (rotación) |
| POST | `/api/auth/logout` | No | Revoca el refresh token enviado |
| POST | `/api/auth/logout-all` | Bearer | Revoca todas las sesiones |
| GET | `/api/auth/me` | Bearer | Perfil del token actual |
| GET | `/api/users/me` | Bearer | Perfil (moneda, presupuesto base) |
| PATCH | `/api/users/me` | Bearer | Actualiza nombre, moneda y presupuesto base |

### Ejemplo de registro
```json
POST /api/auth/register
{
  "name": "Ana Pérez",
  "email": "ana@example.com",
  "password": "Secreta123",
  "currency": "MXN",
  "baseBudget": 12000
}
```

### Ejemplo de perfil
```json
PATCH /api/users/me
Authorization: Bearer <accessToken>
{
  "currency": "COP",
  "baseBudget": 2500000
}
```

## Documentación Swagger
- UI: `http://localhost:4000/api/docs`
- JSON OpenAPI: `http://localhost:4000/api/docs.json`

## Variables de entorno
Ver `.env.example`:
- `PORT`, `NODE_ENV`, `DATABASE_URL`, `CORS_ORIGIN`
- `JWT_SECRET` (obligatorio), `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_DAYS`
- `BCRYPT_SALT_ROUNDS`
