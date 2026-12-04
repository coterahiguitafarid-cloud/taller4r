import swaggerJSDoc from 'swagger-jsdoc'

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Administrador de Finanzas Personales API',
      version: '1.0.0',
      description: 'API de finanzas personales con autenticación JWT, categorías, transacciones y presupuestos.',
    },
    servers: [{ url: process.env.API_URL || 'http://localhost:4000', description: 'API server' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            color: { type: 'string', nullable: true },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            amount: { type: 'string', example: '24.50' },
            description: { type: 'string', nullable: true },
            date: { type: 'string', format: 'date-time' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
            categoryId: { type: 'string' },
          },
        },
        Budget: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            month: { type: 'integer', minimum: 1, maximum: 12 },
            year: { type: 'integer' },
            limit: { type: 'string', example: '500.00' },
            categoryId: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/modules/**/*.js'],
}

export const swaggerSpec = swaggerJSDoc(options)
