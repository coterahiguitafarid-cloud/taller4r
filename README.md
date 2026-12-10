# 💰 Administrador de Finanzas Personales

Aplicación web para gestionar ingresos, egresos, categorías y presupuestos mensuales.  
Proyecto del **Taller 4**: desarrollo backend y frontend + base de datos + GitHub + despliegue.

## 👥 Integrantes

- Farid Daniel Cotera Higuita
- Alejandro Mesa Gutierrez
- Thomas Cano Zapata
- Jose david marin

## 📝 Descripción

La aplicación permite:

- 🔐 Registro e inicio de sesión con JWT, refresh token persistido y sesión restaurada al recargar.
- 👤 Configuración del perfil (nombre, moneda y presupuesto base) guardada en la base de datos.
- 📊 Dashboard con balance del mes, indicadores y resumen de gastos por categoría (endpoint `/api/transactions/summary`).
- 💸 CRUD de transacciones (ingresos/gastos) con filtros en el servidor: fecha, tipo, categoría y búsqueda por texto.
- 🗂️ CRUD de categorías de ingreso/gasto y presupuestos mensuales por categoría, con alerta visual al acercarse o superar el límite.
- 📲 Instalable como PWA (manifiesto, ícono y service worker).

## 🧰 Stack técnico

- **Frontend:** React + Vite + Material UI (MUI), arquitectura Feature-Based, hooks personalizados, Axios, React Router.
- **Backend:** Node.js + Express, JWT + bcrypt, validaciones con Zod, Swagger/OpenAPI.
- **Base de datos:** PostgreSQL + Prisma ORM.
- **Deploy:** frontend en Vercel, backend en Render, base de datos PostgreSQL en la nube (Neon).
- **Calidad:** pruebas automatizadas con `node:test` + Supertest, lint con oxlint.

## 📁 Estructura (monorepo)

```text
taller4r/
├── frontend/   # React + Vite + MUI (PWA)
├── backend/    # Express + Prisma + Swagger
└── README.md
```

## 🗄️ Diagrama Entidad-Relación (DER)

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
      enum type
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

## ⚙️ Instalación local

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
El archivo `frontend/.env` debe apuntar a `http://localhost:4000/api` para trabajar con el backend local.

## 🔑 Variables de entorno

### Backend (`backend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `4000` |
| `NODE_ENV` | Entorno | `development` / `production` |
| `DATABASE_URL` | Conexión PostgreSQL | `postgresql://user:pass@host:5432/db?schema=public` |
| `JWT_SECRET` | Secreto para JWT | `una-clave-larga-segura` |
| `JWT_ACCESS_EXPIRES_IN` | Duración del access token | `15m` |
| `JWT_REFRESH_EXPIRES_DAYS` | Días de vigencia del refresh token | `7` |
| `BCRYPT_SALT_ROUNDS` | Rondas de bcrypt | `12` |
| `CORS_ORIGIN` | Orígenes permitidos (separados por coma) | `http://localhost:5173,https://tu-app.vercel.app` |
| `API_URL` | URL pública del backend, usada por Swagger | `https://finanzas-api-mo77.onrender.com` |

### Frontend (`frontend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API (incluye `/api`) | `http://localhost:4000/api` (local) / `https://finanzas-api-mo77.onrender.com/api` (producción) |

## 🔌 Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/auth/register` | Registro de usuario |
| `POST` | `/api/auth/login` | Inicio de sesión |
| `POST` | `/api/auth/refresh` | Renovación de tokens |
| `POST` | `/api/auth/logout` | Cerrar sesión actual |
| `POST` | `/api/auth/logout-all` | Cerrar todas las sesiones |
| `GET` | `/api/auth/me` | Usuario autenticado |
| `GET/PATCH` | `/api/users/me` | Perfil del usuario |
| `GET/POST/PUT/DELETE` | `/api/categories` | Categorías (`INCOME`/`EXPENSE`) |
| `GET/POST/PUT/DELETE` | `/api/transactions` | Movimientos (filtros `from`, `to`, `type`, `categoryId`, `search`) |
| `GET` | `/api/transactions/summary?month=YYYY-MM` | Resumen mensual |
| `GET/POST/PUT/DELETE` | `/api/budgets` | Presupuestos mensuales por categoría |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/docs` | Swagger UI |

La documentación interactiva y completa está en `/api/docs`.

## 📜 Scripts

### Backend

```bash
npm run dev                  # Desarrollo con nodemon
npm test                     # Pruebas con node:test + Supertest
npm run prisma:generate      # Generar Prisma Client
npm run prisma:migrate       # Migraciones en desarrollo
npm run prisma:migrate:deploy# Migraciones en producción
```

### Frontend

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Compilación de producción
npm run preview  # Vista previa de la compilación
npm run lint     # oxlint
```

## 🚀 Despliegue

### Base de datos (Neon)

1. Crear una base PostgreSQL en Neon.
2. Copiar la `DATABASE_URL` y usarla tanto en Render como en el `.env` local.

### Backend (Render)

- **Root Directory:** `backend`
- **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `DATABASE_URL=<DATABASE_URL de Neon>`
  - `JWT_SECRET=<clave segura>`
  - `JWT_ACCESS_EXPIRES_IN=15m`
  - `JWT_REFRESH_EXPIRES_DAYS=7`
  - `CORS_ORIGIN=http://localhost:5173,https://<tu-frontend>.vercel.app`
  - `API_URL=https://finanzas-api-mo77.onrender.com`

> Después de cambiar `CORS_ORIGIN` hay que hacer un **Manual Deploy** en Render.

### Frontend (Vercel)

- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Production Branch:** `develop` (cambiar a `main` después del cierre del Hito 4)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://finanzas-api-mo77.onrender.com/api`

`frontend/vercel.json` incluye el rewrite SPA necesario para React Router.  
La PWA se registra únicamente en compilaciones de producción.

## 🌐 URLs de producción

- **Frontend (Vercel):** <!-- pega aquí la URL pública de producción de Vercel -->
- **Backend (Render):** https://finanzas-api-mo77.onrender.com
- **Swagger (Backend):** https://finanzas-api-mo77.onrender.com/api/docs
- **Health check:** https://finanzas-api-mo77.onrender.com/api/health

## 🌿 GitFlow

- `main`: versión estable; se actualiza solo con el cierre final del Hito 4.
- `develop`: rama de integración de todos los hitos.
- `feature/*`: trabajo por funcionalidad; se integra a `develop` mediante Pull Request.
- Al finalizar, se abre el PR `develop -> main` (el último merge permitido a `main`).

## ✅ Estado de hitos

- **Hito 1:** base del monorepo, GitFlow y arquitectura inicial.
- **Hito 2:** backend API, base de datos relacional, autenticación JWT y Swagger.
- **Hito 3:** frontend integrado con la API, hooks, dashboard, CRUD y filtros.
- **Hito 4:** PWA, despliegue, documentación final y cierre en `main`.
