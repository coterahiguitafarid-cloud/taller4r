# Administrador de Finanzas Personales

Aplicación web para gestionar ingresos, egresos, categorías y presupuestos mensuales.  
Proyecto del Taller 4: Desarrollo backend y frontend + DB + GitHub + Deploy.

## Integrantes
- <!-- Nombre 1 -->
- <!-- Nombre 2 -->
- <!-- Nombre 3 -->
- <!-- Nombre 4 -->
- <!-- Nombre 5 -->

## Descripción
La aplicación permite:
- Registro e inicio de sesión con JWT y sesión persistente.
- Configuración de perfil (nombre, moneda y presupuesto base).
- Dashboard con balance del mes, KPIs y resumen de gastos por categoría.
- CRUD de transacciones (ingresos/gastos) con filtros por fecha, tipo, categoría y búsqueda por texto.
- CRUD de categorías y presupuestos mensuales con alerta visual al superar el límite.

## Stack técnico
- **Frontend:** React + Vite + Material UI (MUI), arquitectura Feature-Based, hooks/custom hooks.
- **Backend:** Node.js + Express, JWT, validaciones con Zod, Swagger/OpenAPI.
- **Base de datos:** PostgreSQL + Prisma ORM.
- **Deploy:** Frontend en Vercel, Backend en Render, DB PostgreSQL en la nube (Neon/Supabase/Render PostgreSQL).

## Estructura (Monorepo)
```text
taller4r/
├── frontend/   # React + Vite + MUI
├── backend/    # Express + Prisma + Swagger
└── README.md
```

## Diagrama Entidad-Relación (DER)

```mermaid
erDiagram
    USER ||--o{ CATEGORY : owns
    USER ||--o{ TRANSACTION : owns
    USER ||--o{ BUDGET : owns
    USER ||--o{ SESSION : has
    CATEGORY ||--o{ TRANSACTION : classifies
    CATEGORY ||--o{ BUDGET : limits

    USER {
      string id PK
      string email UK
      string password
      string name
      string currency
      decimal baseBudget
      datetime createdAt
      datetime updatedAt
    }
    CATEGORY {
      string id PK
      string name
      string color
      string userId FK
      datetime createdAt
      datetime updatedAt
    }
    TRANSACTION {
      string id PK
      decimal amount
      string description
      datetime date
      enum type
      string userId FK
      string categoryId FK
      datetime createdAt
      datetime updatedAt
    }
    BUDGET {
      string id PK
      int month
      int year
      decimal limit
      string userId FK
      string categoryId FK
      datetime createdAt
      datetime updatedAt
    }
    SESSION {
      string id PK
      string refreshTokenHash UK
      string userId FK
      datetime expiresAt
      datetime revokedAt
      datetime createdAt
    }
```

## Instalación local

### Requisitos
- Node.js 20+ (recomendado LTS)
- npm
- PostgreSQL (local o en la nube)

### 1) Clonar
```bash
git clone https://github.com/coterahiguitafarid-cloud/taller4r.git
cd taller4r
```

### 2) Backend
```bash
cd backend
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate:deploy
npm run dev
```
Backend: `http://localhost:4000`  
Swagger: `http://localhost:4000/api/docs`

### 3) Frontend
En otra terminal:
```bash
cd frontend
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## Variables de entorno

### Backend (`backend/.env`)
| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `4000` |
| `NODE_ENV` | Entorno | `development` / `production` |
| `DATABASE_URL` | Conexión PostgreSQL | `postgresql://user:pass@host:5432/db?schema=public` |
| `JWT_SECRET` | Secreto para JWT | `una-clave-larga-segura` |
| `JWT_ACCESS_EXPIRES_IN` | Duración access token | `15m` |
| `JWT_REFRESH_EXPIRES_DAYS` | Días refresh token | `7` |
| `BCRYPT_SALT_ROUNDS` | Rondas bcrypt | `12` |
| `CORS_ORIGIN` | Orígenes permitidos (coma para varios) | `http://localhost:5173,https://tu-app.vercel.app` |
| `API_URL` | URL pública del backend (Swagger) | `https://tu-backend.onrender.com` |

### Frontend (`frontend/.env`)
| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:4000/api` (local) / `https://tu-backend.onrender.com/api` (prod) |

## Endpoints principales
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Renovar sesión
- `GET /api/auth/me` - Usuario autenticado
- `GET/PATCH /api/users/me` - Perfil
- `GET/POST/PUT/DELETE /api/categories` - Categorías
- `GET/POST/PUT/DELETE /api/transactions` - Transacciones (filtros: `from`, `to`, `type`, `categoryId`, `search`)
- `GET /api/transactions/summary?month=YYYY-MM` - Resumen mensual
- `GET/POST/PUT/DELETE /api/budgets` - Presupuestos
- `GET /api/docs` - Swagger UI

## Despliegue

### Base de datos (Neon / Supabase / Render PostgreSQL)
1. Crear una base PostgreSQL.
2. Copiar la `DATABASE_URL`.

### Backend (Render)
- **Root Directory:** `backend`
- **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `DATABASE_URL=<tu DATABASE_URL>`
  - `JWT_SECRET=<clave segura>`
  - `CORS_ORIGIN=https://<tu-frontend>.vercel.app`
  - `API_URL=https://<tu-backend>.onrender.com`

### Frontend (Vercel)
- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL=https://<tu-backend>.onrender.com/api`

> Nota: `frontend/vercel.json` incluye rewrite SPA para React Router.

## URLs de producción
- **Frontend (Vercel):** <!-- https://... -->
- **Backend (Render):** <!-- https://... -->
- **Swagger (Backend):** <!-- https://.../api/docs -->

## GitFlow
- `main`: producción / entrega final.
- `develop`: integración.
- `feature/*`: trabajo por funcionalidad.

## Estado de hitos
- Hito 1: base de arquitectura y configuración.
- Hito 2: backend API, DB relacional, auth JWT, Swagger.
- Hito 3: frontend integrado con API, hooks y dashboard.
- Hito 4: despliegue, README final y cierre en `main`.
