# Administrador de Finanzas Personales

Aplicación web para gestionar ingresos, egresos, categorías y presupuestos mensuales.

## Estado
**Hito 1 / Commit base**: inicialización de arquitectura y configuración base. No se ha implementado la lógica funcional completa.

## Estructura (Monorepo)
- `frontend/` - React + Vite + Material UI, arquitectura Feature-Based.
- `backend/` - Node.js + Express + Prisma + PostgreSQL, Swagger base.

## GitFlow
- `main`: producción/entregas estables.
- `develop`: integración.
- `feature/*`: trabajo por funcionalidad, creadas desde `develop`.

## Requisitos técnicos cubiertos en esta base
- Frontend: React + Vite, hooks, estructura feature-based (`auth`, `dashboard`, `transactions`, `categories`), MUI con tema claro/oscuro.
- Backend: Express, estructura modular, middleware de errores, CORS, Swagger base, configuración Prisma/PostgreSQL.
- DB: esquema relacional inicial (`User`, `Category`, `Transaction`, `Budget`) con FKs e índices.

## Instalación local

### Backend
```bash
cd backend
cp .env.example .env   # En PowerShell: Copy-Item .env.example .env
npm install
npm run prisma:generate
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Variables de entorno (backend)
Ver `backend/.env.example`.

## Próximos hitos
- Hito 2: migraciones, CRUD usuarios/categorías/transacciones, JWT, Swagger completo.
- Hito 3: integración frontend-API con custom hooks, vistas MUI responsivas, filtros/dashboard.
- Hito 4: PWA, despliegue Vercel/Render, README final y merge a main.
