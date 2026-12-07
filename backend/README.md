# Backend - Administrador de Finanzas Personales

API base con Node.js + Express + Prisma + PostgreSQL + Swagger.

## Setup
1. Copiar `.env.example` a `.env` y configurar `DATABASE_URL`.
2. Instalar dependencias: `npm install`
3. Generar cliente Prisma: `npm run prisma:generate`
4. Ejecutar en desarrollo: `npm run dev`

## Endpoints base
- `GET /api/health`
- `GET /api/docs` (Swagger UI)

## Nota
Este es el commit base (hito 1): estructura, conexión DB y documentación inicial. CRUD/JWT/migraciones funcionales completas se implementan en el hito 2.
