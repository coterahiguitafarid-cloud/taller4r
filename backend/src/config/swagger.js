import swaggerJSDoc from 'swagger-jsdoc'

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Administrador de Finanzas Personales API',
      version: '1.0.0',
      description: [
        'API para el taller de finanzas personales.',
        'Incluye autenticación JWT con access token y refresh token persistido,',
        'perfil de usuario (moneda y presupuesto base) y documentación interactiva.',
      ].join(' '),
    },
    servers: [{ url: process.env.API_URL || 'http://localhost:4000', description: 'API server' }],
    tags: [
      { name: 'System', description: 'Estado del servicio' },
      { name: 'Auth', description: 'Registro, login, refresh y cierre de sesión' },
      { name: 'Users', description: 'Perfil del usuario autenticado' },
      { name: 'Categories', description: 'CRUD de categorías de ingresos y gastos' },
      { name: 'Transactions', description: 'CRUD de movimientos, filtros y resumen mensual' },
      { name: 'Budgets', description: 'Presupuestos mensuales por categoría' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'clx0a1b2c3d4e5f6g7h8i9j0' },
            name: { type: 'string', example: 'Ana Pérez' },
            email: { type: 'string', format: 'email', example: 'ana@example.com' },
            currency: { type: 'string', example: 'MXN' },
            baseBudget: { type: 'number', nullable: true, example: 12000 },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            accessToken: { type: 'string', description: 'JWT de acceso' },
            refreshToken: { type: 'string', description: 'Token opaco para renovar la sesión' },
            tokenType: { type: 'string', example: 'Bearer' },
            expiresIn: { type: 'string', example: '15m' },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 80, example: 'Ana Pérez' },
            email: { type: 'string', format: 'email', example: 'ana@example.com' },
            password: {
              type: 'string',
              format: 'password',
              minLength: 8,
              maxLength: 72,
              description: 'Debe incluir al menos una letra y un número',
              example: 'Secreta123',
            },
            currency: { type: 'string', default: 'USD', example: 'MXN' },
            baseBudget: { type: 'number', nullable: true, minimum: 0, example: 12000 },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'ana@example.com' },
            password: { type: 'string', format: 'password', example: 'Secreta123' },
          },
        },
        RefreshRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string', description: 'Refresh token emitido en login o refresh' },
          },
        },
        UpdateProfileRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 80, example: 'Ana María' },
            currency: { type: 'string', example: 'COP' },
            baseBudget: { type: 'number', nullable: true, minimum: 0, example: 2500000 },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'clx0a1b2c3d4e5f6g7h8i9j0' },
            name: { type: 'string', example: 'Alimentación' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE'], example: 'EXPENSE' },
            color: { type: 'string', nullable: true, example: '#454549' },
            userId: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CategoryRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 60, example: 'Alimentación' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE'], default: 'EXPENSE' },
            color: { type: 'string', nullable: true, example: '#454549' },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            amount: { type: 'number', example: 185000 },
            description: { type: 'string', nullable: true, example: 'Mercado semanal' },
            date: { type: 'string', format: 'date-time' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
            categoryId: { type: 'string' },
            userId: { type: 'string' },
            category: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                color: { type: 'string', nullable: true },
              },
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        TransactionRequest: {
          type: 'object',
          required: ['amount', 'date', 'type', 'categoryId'],
          properties: {
            amount: { type: 'number', exclusiveMinimum: 0, example: 185000 },
            description: { type: 'string', maxLength: 200, nullable: true, example: 'Mercado semanal' },
            date: { type: 'string', format: 'date', example: '2026-12-03' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
            categoryId: { type: 'string' },
          },
        },
        MonthSummary: {
          type: 'object',
          properties: {
            month: { type: 'string', example: '2026-12' },
            income: { type: 'number', example: 4200000 },
            expenses: { type: 'number', example: 1229000 },
            balance: { type: 'number', example: 2971000 },
            byCategory: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  categoryId: { type: 'string' },
                  name: { type: 'string' },
                  color: { type: 'string', nullable: true },
                  total: { type: 'number' },
                },
              },
            },
          },
        },
        Budget: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            month: { type: 'integer', example: 12 },
            year: { type: 'integer', example: 2026 },
            limit: { type: 'number', example: 900000 },
            categoryId: { type: 'string' },
            category: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                color: { type: 'string', nullable: true },
              },
            },
            userId: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        BudgetRequest: {
          type: 'object',
          required: ['categoryId', 'month', 'year', 'limit'],
          properties: {
            categoryId: { type: 'string' },
            month: { type: 'integer', minimum: 1, maximum: 12, example: 12 },
            year: { type: 'integer', example: 2026 },
            limit: { type: 'number', exclusiveMinimum: 0, example: 900000 },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Correo o contraseña incorrectos' },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
      },
      responses: {
        Unauthorized: {
          description: 'No autenticado o token inválido',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        NotFound: {
          description: 'Recurso no encontrado',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        ValidationError: {
          description: 'Datos de entrada inválidos',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    },
  },
  apis: ['./src/modules/**/*.js', './src/index.js'],
}

export const swaggerSpec = swaggerJSDoc(options)
