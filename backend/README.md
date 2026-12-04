# Backend - Administrador de Finanzas Personales

API de finanzas personales con Node.js, Express, Prisma, PostgreSQL y Swagger.

## Trabajo realizado (P3)
- Se agregaron el modelo de usuarios, categorías, transacciones y presupuestos mensuales en Prisma, junto con la migración inicial.
- Se implementó registro e inicio de sesión con contraseñas protegidas y tokens JWT.
- Se agregó CRUD para categorías, transacciones y presupuestos mensuales por categoría.
- Las transacciones se pueden filtrar por fechas, tipo, categoría y texto.
- Las rutas privadas usan el usuario del token para que cada persona solo pueda ver y modificar sus propios datos.
- Se agregaron validaciones, respuestas de error y documentación en Swagger.

Para comprobar las validaciones del backend, ejecuta `npm test`.

## Setup
1. Copiar `.env.example` a `.env` y configurar `DATABASE_URL` con la cadena directa de Neon (no la URL `-pooler`) y `sslmode=require`. No subir `.env`.
2. Reemplazar `JWT_SECRET` por un secreto aleatorio de al menos 32 caracteres.
3. Instalar dependencias: `npm install`
4. Generar cliente Prisma: `npm run prisma:generate`
5. Aplicar migraciones con la base configurada: `npm run prisma:migrate`
6. Ejecutar en desarrollo: `npm run dev`

## Endpoints
- `GET /api/health`
- `GET /api/docs` (Swagger UI)
- `POST /api/auth/register` y `POST /api/auth/login` (devuelven un JWT)
- Categorías: CRUD en `/api/categories`
- Transacciones: CRUD en `/api/transactions`; filtros `dateFrom`, `dateTo`, `type`, `categoryId` y `search`
- Presupuestos mensuales por categoría: CRUD en `/api/budgets`; filtros `month` y `year`

Las rutas de categorías, transacciones y presupuestos requieren `Authorization: Bearer <token>`. Los registros siempre quedan limitados al usuario autenticado.

## Nota
Las migraciones deben ejecutarse únicamente contra la base de datos de desarrollo prevista por el equipo.
